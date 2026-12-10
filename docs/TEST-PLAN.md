# Test plan

Status: P2. Core rules, content schema, the import path and the storage adapter have automated
tests.

## Automated (Vitest, Node)

| Area | File | What it proves |
|---|---|---|
| Curriculum data | `packages/course-core/src/curriculum.test.ts` | 43 modules, unique IDs, all 85 baseline IDs assigned, phases ordered |
| Graph rules | `packages/course-core/src/validation.test.ts` | missing prerequisite rejected, cycle rejected, self-reference rejected, valid graph accepted |
| Progress rules | `packages/course-core/src/progress.test.ts` | locked until prerequisites pass, no automatic pass, lesson completion recorded once, unknown module rejected, schema version checked, corrupted record rejected |
| Storage adapter | `apps/web/src/storage/progressStore.test.ts` | IndexedDB round trip, one-time `localStorage` migration, fallback to `localStorage`, fallback to memory, downgrade when IndexedDB will not open, corrupted record rejected and kept, mirror for the pre-React readers, clear, write order |
| Content schema | `packages/course-core/src/content.test.ts` | version 1 accepted, wrong version rejected, missing Spanish rejected, unknown key rejected, authored mismatch and missing content reported |
| Content files | `apps/web/src/content/content.test.ts` | every file parses, the set agrees with the curriculum, a broken file maps to its file and field, module 01 lessons 1.1 and 1.2 load |

## Manual, per release

1. Open `/` and confirm the redirect to `/en/dashboard`.
2. Mark lessons 1.1 and 1.2 complete, reload, confirm the state is kept.
3. Switch to `/es/...`, confirm the same progress and Spanish labels, no clipped text.
4. Export progress, reset, import the file, confirm the state returns.
5. Import a text file that is not JSON, confirm a clear error and no data loss.
6. Toggle theme, confirm both themes read and the focus ring is visible on Tab.
7. Narrow the window to 360 px, confirm no horizontal scroll.
8. Run `npm run build:offline`, open the file with the network blocked, confirm no request is made.

## Planned, not present

Type assertion tests with expected diagnostics (positive and negative), property tests for laws,
Playwright end-to-end, adversarial sandbox tests, offline request audit, contrast audit.
