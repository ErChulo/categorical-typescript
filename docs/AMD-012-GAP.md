# AMD-012 gap matrix

Baseline: AMD-012 revision 1.0, gate G32. This file records what exists, what is missing and what
blocks each subgate. It claims no pass. The gate rows live in `docs/ACCEPTANCE-GATES.md`, and the
requirements are R-T01 to R-T21 in `docs/REQUIREMENTS.md`.

Inspected on 2026-12-16 at commit `dbee5ff`; run lifecycle notes updated 2026-12-18; selector assignment and run-history polish notes updated 2026-12-18; D01 capstone notes updated 2026-12-19; D02 capstone notes updated 2026-12-19; D03 capstone notes updated 2026-12-19; D04 capstone notes updated 2026-12-19; D05 capstone notes updated 2026-12-19.

## Summary

- `packages/course-core/src/random.ts` holds one documented deterministic generator, a 32-bit seed
  hash and a run-seed check, with fixed test vectors. It uses no `Math.random` and no clock.
- `packages/course-core/src/selector.ts` holds the blueprint, the eligibility filter and the
  selection: verified status, prerequisites against the mastery snapshot, difficulty strata,
  objective coverage, stable order, deterministic tie-breaks, no repeat within one assignment and
  explicit `insufficient-bank` and `blueprint-unmet` results.
- `packages/course-core/src/courseRun.ts` holds the run, chapter-cycle, attempt and assignment
  snapshot schema, with validation and a stored version for each reference.
- `packages/course-core/src/completion.ts` holds one completion predicate: all 43 modules passed,
  the six required capstones passed, no unresolved critical error. The Excel track is not read.
- Progress schema 6 adds explicit chapter and run ids to archived module and capstone progress for chapter resets and course restarts. Schema 5 added the archive list, and schema 4 added course runs, the active run, archived runs, and capstone attempt history and pass evidence, with migrations from versions 1 to 5 (version 4 migrates with an empty archive and version 5 derives explicit ids once from stored cycles and runs). One shared capstone gate requires a reviewed capstone assessment and a stored passing capstone attempt; C01, C02, C03, C04, C05 and C06 are reviewed required capstone pilots and optional D01, D02, D03, D04 and D05 are reviewed optional pilots (ADR 0015, ADR 0016, ADR 0017, ADR 0018, ADR 0019, ADR 0020, ADR 0021, ADR 0022, ADR 0023, ADR 0024, ADR 0025), so their attempts and passes can be recorded while the remaining optional domain capstone D06 stays review-pending.
- The bank holds twelve verified M13 and M14 items. The reviewed M13 and M14 pages grade them
  directly, and `markModulePassed` is called after a passed attempt. M13 is the reviewed pilot
  entry with no module prerequisite, so the fresh E2E M13 path reaches the assessment with no
  seed; the M14 path checks the lock, passes M13 through the interface, then passes M14. The
  assessment page now opens or restores a stored selector assignment before the form and shows
  its item ids; it also draws non-graded practice sets from a `-practice` blueprint. The reviewed
  form still grades its fixed reviewed parts, while capstone workspaces record reviewed checks-only passes from exact answers and notes.
- The app starts a run with a stored seed on first load and resumes it on reload. Settings
  restarts the course after a confirmation; the chapter page resets a chapter after a
  confirmation that shows a compact dependent count with a collapsible exact scope list. The
  dashboard run history lists runs with local dates, a time-zone label, run anchors and
  archived progress entries newest first, with local timestamps and zone, a linked chapter id
  or archived run id anchor, and the archived module passes, completed lessons, attempt scores,
  capstone evidence and attempts; an earlier restart with no module or capstone results is
  explained. Links read these stored ids, not timestamps. Reset and restart
  archive progress and run history and keep drafts and preferences; open chapter cycles close
  with the archived run. Archived progress holds at most two entries and drops the oldest when a
  new archive is recorded, and reset and restart refuse a candidate record over the 1 MB import
  limit. Archived passes require their reviewed assessments. Confirmations move focus to the
  confirm button; Escape or Cancel returns focus to the trigger; a successful restart returns
  focus to its trigger and a successful chapter reset moves focus to its result notice. Handler
  refs ignore a repeated call in the same tick.
- The assessment page uses the selector through `openAssignment`: an assessment assignment is
  stored before the form, reused on reload and closed on submit; each practice draw creates a
  fresh `P01`/`P02` attempt with three verified items and never grades or unlocks. Weak concepts
  come from failed part scores. A Chromium smoke test covers the stored M13 assignment, reload
  restore and two practice sets; jsdom and core tests cover draw, close, reuse, failures and
  practice blueprint import validation. The reviewed form still grades its fixed parts rather
  than the drawn items. There is no concurrent-tab conflict detection and no per-run grouping of
  assessment outcomes, assignment outcomes or artifact links. C01 through C06 and optional D01, D02, D03, D04 and D05 are reviewed checks-only pilots;
  the remaining optional domain capstone (D06) has no reviewed assessment. Archived progress shows stored attempts and
  capstone evidence. The browser paths cover assessment
  retry, module pass, course restart and chapter reset.
- Subgate status: no `PASS`. G32.01 to G32.06, G32.08 to G32.16, G32.18 to G32.21 are
  `PARTIAL`; G32.07 is `NOT VERIFIED`; G32.17 is `NOT STARTED` (no graded variant exists to
  compare).

## Subgate by subgate

| Subgate | Exists | Missing | Next step or blocker |
|---|---|---|---|
| G32.01 | Fixed worked examples are static lesson data and do not change between visits; the app starts a run with a secure seed on first load, resumes it on reload, restarts the course from Settings with a new run id and seed, and starts a new chapter cycle on chapter reset, each after confirmation | A selector assignment trigger and a run attempt stored by the grading flow | Wire the attempt flow after reviewed blueprints exist |
| G32.02 | `random.ts` with documented constants and test vectors; `selector.test.ts` proves identical input gives identical output | A check across Node and the browser runtime | Add the browser side when the selector reaches the page |
| G32.03 | The progress record, active run, run list, code drafts and selector assignments survive reload; language and theme changes do not redraw anything | A dedicated check for closure, language, theme and orientation across an active assignment | Extend browser checks when a drawn assignment enters the reviewed form |
| G32.04 | Eligibility filter: verified status, prerequisites against mastery, difficulty strata and objective coverage; `openAssignment` calls `selectAssignment` for M13/M14 assessments and practice sets using concepts from unlocked authored lessons | Domain, environment and language fields in the bank item schema; the reviewed form still grades fixed parts | Extend the bank schema, then the filter |
| G32.05 | Blueprint check covers count, permitted difficulties, objective coverage and no repeat; assignment snapshots validate on import; practice uses a `-practice` blueprint | Per-stratum minimum; the reviewed M13/M14 pages still grade their fixed reviewed parts rather than the drawn items | Wire drawn items into reviewed grading after the bank grows |
| G32.06 | Bank validator and `check:bank` unchanged; the selector skips every non-verified item | Authored items; a seeded instance counter that shows inflation is impossible | Author the bank (OI-026), then add the counter test |
| G32.07 | None | Templates, parameter sets, oracles, boundary cases and validation evidence | Author templates under AMD-009 |
| G32.08 | Full novelty order with tests: unseen, then an unattempted variant of an attempted family, then least recently seen; no repeat inside one assignment | Run records for the seen and attempted lists: the selector takes both as inputs, and nothing in the app writes them | Persist exposure and attempted ids with the run |
| G32.09 | `insufficient-bank`, `blueprint-unmet`, locked-module and other failures return explicit results; `AssessmentPage` shows translated failure banners | Recovery is only retry or another practice draw | Add a bank-aware recovery route if the bank shrinks |
| G32.10 | Attempt records and run attempts have ids; `openRunAttempt` reuses an open assessment attempt on reload and closes it on submit; practice creates fresh `P01`/`P02` attempts; jsdom and Chromium smoke tests cover reuse and practice attempts | Restoring the assessment form draft across reload | Persist form drafts if interrupted-attempt UX is required |
| G32.11 | `resetChapterProgress` closes the open cycle, starts the next cycle and archives and clears current progress for the chapter and transitive dependents (`chapterResetScope`); archived modules and capstones keep their attempts and passes as history and derived status marks dependents `LOCKED`; the chapter page confirms with the exact module and capstone list, moves focus to the confirm button and then to the result notice when the trigger is removed; the dashboard run history shows the archived entry with its explicit chapter id, lessons, passes, attempts and capstone evidence; archives keep the newest two entries and drop the oldest when a new archive is recorded; core and jsdom tests cover the scope, archive validation including reviewed assessments and explicit ids, archive retention, cancel, Escape, confirm and focus; a Chromium test covers cancel, Escape, focus, the scope, the result message, stored archive fields and the history after reload | A browser check that software drafts survive reset and restart; artifact links in history | Add artifact links when recoverable project records exist |
| G32.12 | Settings restart archives the active run and all current module and capstone progress, closes open chapter cycles with the archived run, starts a new run id and seed, and keeps run history, closed chapter cycles, run attempts, language and theme; the dashboard run history lists runs with dates and archived entries with the explicit archived run id, lessons, passes, attempts, capstone evidence and attempts, and links archives by stored ids rather than timestamps; drafts live in the separate code store; core, provider and jsdom tests cover it, including archive retention; a Chromium test covers cancel, Escape, focus return to the trigger, the result message, stored archive fields and the history after reload | Per-run grouping of assessment outcomes and artifact links; a browser check that drafts survive restart | Add run-level artifact links when recoverable project records exist |
| G32.13 | Confirmations move focus to the confirm button; Escape or Cancel returns focus to the trigger, or to the result notice after a successful chapter reset; handler refs ignore a repeated call in the same tick; jsdom and Chromium tests cover cancel, Escape, focus and confirm for both actions, including a same-tick duplicate confirm click | Concurrent-tab conflict detection, interrupted-write and duplicate-attempt tests | Add storage conflict detection and failure tests |
| G32.14 | `openAssignment` draws non-graded practice sets from a `-practice` blueprint; weak concepts come from failed parts with fallback to blueprint objectives; practice never grades or unlocks; tests cover P01/P02 and no module attempts | A dedicated weak-concept ordering assertion | Add a weak-concept test with a failed assessed part |
| G32.15 | Bank prompts are bilingual; assignment notes, failure banners, practice labels and recovery actions have English and Spanish keys and tests | No cross-language assignment equivalence comparison | Compare drawn ids and labels across languages in tests |
| G32.16 | Strict schema validation and migrations from versions 1 to 5 with tests; schema 6 adds explicit chapter and run ids to archives; archived entries validate lessons, attempts, reviewed assessments, pass dates, evidence, ids and chapter-reset scope; archives keep the newest two and enforce the 1 MB import limit; runs, run attempts and archives round-trip through export/import; import validation accepts practice `-practice` snapshots and rejects an assessment snapshot used as practice; C01 through C06 and optional D01, D02, D03, D04 and D05 are reviewed
checks-only capstone pilots whose attempts and passes round-trip | Certificates; drawn assignments for the reviewed form | Add certificates and draw assignments for the reviewed form |
| G32.17 | None | Authored variants and an editorial equivalence review | Author and review (OI-026) |
| G32.18 | The offline single-file build exists and needs no network | The lifecycle to test offline | Test after the actions exist |
| G32.19 | The Excel track stays outside `COURSE_MODULES`; `completion.ts` does not read it and a test covers that | An end-to-end assertion on core totals | Add with the completion work |
| G32.20 | Browser paths cover fresh M13/M14 attempts, retries, pending passes, unlocks, forged storage/import rejection, dashboard next steps, Settings restart and chapter reset with cancel/Escape/focus/result messages/archived history, and a Chromium smoke test covers the stored M13 assignment, reload restore and two non-graded practice sets; run-history tests cover local dates, zone labels, compact reset scope, linked chapter/run ids and empty-restart explanation | Drawn assignments inside the reviewed form; full curriculum coverage; a browser check that drafts survive reset and restart | Add assignment-aware grading, then the artifact links |
| G32.21 | `npm run typecheck`, `npm test`, `npm run validate:content` and `npm run build` pass | The existing gates are not all passing | Continue the gate work |
