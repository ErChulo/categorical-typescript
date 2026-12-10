# ADR 0006 — IndexedDB is the primary progress store

Date: 2026-12-10
Status: Accepted

## Context

ADR 0003 shipped `localStorage` first and recorded the gap as OI-002. SPEC §7 and R-D04 ask for
IndexedDB with feature detection and a manual JSON fallback. IndexedDB is asynchronous and has
version upgrades; the shell needs the record before it renders a page.

## Decision

1. The shell asks `apps/web/src/storage/progressStore.ts` for progress. That module picks one
   backend at startup:
   - IndexedDB (database `categorical-typescript`, store `progress`, key `ct.progress.v1`) when the
     API exists and the database opens;
   - `localStorage`, probed with a real write, when IndexedDB is absent, blocked or refuses to open;
   - memory when both refuse, with a visible warning in Settings.
2. The adapter is asynchronous. `ProgressProvider` loads before it saves, so a load never replaces a
   fresh record, and it serializes writes, so an older record cannot land after a newer one.
3. A record left by the `localStorage` era is copied into IndexedDB on the first load. The old text
   stays until the copy succeeds.
4. The JSON text is mirrored into the old `localStorage` key while IndexedDB is primary. Two readers
   run before React state exists: the `/` language redirect and the content error page. The mirror
   keeps their synchronous read correct. IndexedDB stays the source of truth.
5. Export and import remain the durability guarantee.

## Consequences

- A browser with no IndexedDB still keeps progress, and Settings names the store in use.
- No new dependency: a short promise wrapper covers the part of the IndexedDB API the adapter uses.
- Attempt history still lives only in memory. That is phase 6 (OI-026).
- `progressStore.test.ts` covers the IndexedDB path, the migration, both fallbacks, the corrupted
  record and the write order against a small in-memory IndexedDB stand-in.
