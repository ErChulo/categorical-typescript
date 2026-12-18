# AMD-012 gap matrix

Baseline: AMD-012 revision 1.0, gate G32. This file records what exists, what is missing and what
blocks each subgate. It claims no pass. The gate rows live in `docs/ACCEPTANCE-GATES.md`, and the
requirements are R-T01 to R-T21 in `docs/REQUIREMENTS.md`.

Inspected on 2026-12-16 at commit `dbee5ff`; run lifecycle notes updated 2026-12-18.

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
- Progress schema 6 adds explicit chapter and run ids to archived module and capstone progress for chapter resets and course restarts. Schema 5 added the archive list, and schema 4 added course runs, the active run, archived runs, and capstone attempt history and pass evidence, with migrations from versions 1 to 5 (version 4 migrates with an empty archive and version 5 derives explicit ids once from stored cycles and runs). One shared capstone gate requires a reviewed capstone assessment and a stored passing capstone attempt; the app registers no capstone assessment, so no capstone can pass in the browser.
- The bank holds twelve verified M13 and M14 items. The reviewed M13 and M14 pages grade them
  directly, and `markModulePassed` is called after a passed attempt. M13 is the reviewed pilot
  entry with no module prerequisite, so the fresh E2E M13 path reaches the assessment with no
  seed; the M14 path checks the lock, passes M13 through the interface, then passes M14. The selector has no real assignment yet, and
  no capstone can pass in the browser.
- The app starts a run with a stored seed on first load and resumes it on reload. Settings
  restarts the course after a confirmation; the chapter page resets a chapter after a
  confirmation that lists the dependent modules and capstones. The dashboard run history lists
  runs with their dates and shows archived progress entries newest first, with the reset or
  restart time, the explicit chapter id or archived run id, and the archived module
  passes, completed lessons, attempt scores, capstone evidence and attempts. Run history links
  read these stored ids, not timestamps. Reset and restart
  archive progress and run history and keep drafts and preferences; open chapter cycles close
  with the archived run. Archived progress holds at most two entries and drops the oldest when a
  new archive is recorded, and reset and restart refuse a candidate record over the 1 MB import
  limit. Archived passes require their reviewed assessments. Confirmations move focus to the
  confirm button; Escape or Cancel returns focus to the trigger; a successful restart returns
  focus to its trigger and a successful chapter reset moves focus to its result notice. Handler
  refs ignore a repeated call in the same tick.
- No learner interface uses the selector. There is no assignment persistence in the browser, no
  attempt ID in the grading flow, no additional-practice action, no concurrent-tab conflict
  detection, and no per-run grouping of assessment outcomes, assignment outcomes or artifact
  links; archived progress shows stored attempts and capstone evidence. The browser paths cover
  assessment retry, module pass, course restart and chapter reset.
- Subgate status: no `PASS`. G32.01, G32.02, G32.04, G32.05, G32.06, G32.08, G32.09, G32.11,
  G32.12, G32.13, G32.16, G32.18, G32.19, G32.20 and G32.21 are `PARTIAL`; G32.07 is
  `NOT VERIFIED`; G32.03, G32.10, G32.14, G32.15 and G32.17 are `NOT STARTED`.

## Subgate by subgate

| Subgate | Exists | Missing | Next step or blocker |
|---|---|---|---|
| G32.01 | Fixed worked examples are static lesson data and do not change between visits; the app starts a run with a secure seed on first load, resumes it on reload, restarts the course from Settings with a new run id and seed, and starts a new chapter cycle on chapter reset, each after confirmation | A selector assignment trigger and a run attempt stored by the grading flow | Wire the attempt flow after reviewed blueprints exist |
| G32.02 | `random.ts` with documented constants and test vectors; `selector.test.ts` proves identical input gives identical output | A check across Node and the browser runtime | Add the browser side when the selector reaches the page |
| G32.03 | The progress record, active run, run list and code drafts survive reload; language and theme changes do not redraw anything | Any stored assignment, so there is nothing to restore | Persist assignments with the run |
| G32.04 | Eligibility filter: verified status, prerequisites against mastery, difficulty strata and objective coverage | Domain, environment and language fields in the bank item schema | Extend the bank schema, then the filter |
| G32.05 | Blueprint check covers count, the permitted difficulty levels, objective coverage and no repeat, with tests; it has no per-stratum minimum | A selector assignment in `AssessmentPage`; the M13 and M14 pages use their reviewed parts directly, and the bank has twelve items | Wire the selector to reviewed blueprints, then author with the bank |
| G32.06 | Bank validator and `check:bank` unchanged; the selector skips every non-verified item | Authored items; a seeded instance counter that shows inflation is impossible | Author the bank (OI-026), then add the counter test |
| G32.07 | None | Templates, parameter sets, oracles, boundary cases and validation evidence | Author templates under AMD-009 |
| G32.08 | Full novelty order with tests: unseen, then an unattempted variant of an attempted family, then least recently seen; no repeat inside one assignment | Run records for the seen and attempted lists: the selector takes both as inputs, and nothing in the app writes them | Persist exposure and attempted ids with the run |
| G32.09 | `insufficient-bank` and `blueprint-unmet` results, a bounded alternative count and tests | A visible, translated message | Show the result in the assessment page |
| G32.10 | Attempt records in the schema | Attempt IDs in the grading flow; the existing history is keyed by variant | Migrate the attempt flow, then test retry and resume |
| G32.11 | `resetChapterProgress` closes the open cycle, starts the next cycle and archives and clears current progress for the chapter and transitive dependents (`chapterResetScope`); archived modules and capstones keep their attempts and passes as history and derived status marks dependents `LOCKED`; the chapter page confirms with the exact module and capstone list, moves focus to the confirm button and then to the result notice when the trigger is removed; the dashboard run history shows the archived entry with its explicit chapter id, lessons, passes, attempts and capstone evidence; archives keep the newest two entries and drop the oldest when a new archive is recorded; core and jsdom tests cover the scope, archive validation including reviewed assessments and explicit ids, archive retention, cancel, Escape, confirm and focus; a Chromium test covers cancel, Escape, focus, the scope, the result message, stored archive fields and the history after reload | A browser check that software drafts survive reset and restart; artifact links in history | Add artifact links when recoverable project records exist |
| G32.12 | Settings restart archives the active run and all current module and capstone progress, closes open chapter cycles with the archived run, starts a new run id and seed, and keeps run history, closed chapter cycles, run attempts, language and theme; the dashboard run history lists runs with dates and archived entries with the explicit archived run id, lessons, passes, attempts, capstone evidence and attempts, and links archives by stored ids rather than timestamps; drafts live in the separate code store; core, provider and jsdom tests cover it, including archive retention; a Chromium test covers cancel, Escape, focus return to the trigger, the result message, stored archive fields and the history after reload | Per-run grouping of assessment outcomes and artifact links; a browser check that drafts survive restart | Add run-level artifact links when recoverable project records exist |
| G32.13 | Confirmations move focus to the confirm button; Escape or Cancel returns focus to the trigger, or to the result notice after a successful chapter reset; handler refs ignore a repeated call in the same tick; jsdom and Chromium tests cover cancel, Escape, focus and confirm for both actions, including a same-tick duplicate confirm click | Concurrent-tab conflict detection, interrupted-write and duplicate-attempt tests | Add storage conflict detection and failure tests |
| G32.14 | A `practice` purpose in the selector | A weak-concept policy and the additional-practice action | Define the policy, then the action |
| G32.15 | Bank prompts are bilingual data; item ids are language-neutral | Any assignment shown in the interface | Add the bilingual check with the page |
| G32.16 | Strict schema validation and migrations from versions 1 to 5, with tests; schema 5 archives module and capstone progress on chapter reset and course restart; schema 6 adds explicit chapter and run ids to archived entries, derives them once when migrating version 5 records (using archived module ownership for colliding chapter timestamps and rejecting missing or ambiguous matches), and validates ids, chapter-reset scope and archived runs; archived entries are validated for authored lessons, attempt history, reviewed assessments, pass dates and evidence; at most two archives are kept, dropping the oldest when a new archive is recorded, and transitions refuse a candidate over the 1 MB import limit; runs and archived progress round-trip through serialization and export/import; the import-limit tests show one full archive beside a full run fits and two exceed the limit; synthetic capstone attempts and passes round-trip | Certificates and drawn assignments in the export file; import of a drawn assignment; a real reviewed capstone assessment (the attempt screen path is covered only with a test-only reviewed C01 definition) | Add assignments and certificates to the export step |
| G32.17 | None | Authored variants and an editorial equivalence review | Author and review (OI-026) |
| G32.18 | The offline single-file build exists and needs no network | The lifecycle to test offline | Test after the actions exist |
| G32.19 | The Excel track stays outside `COURSE_MODULES`; `completion.ts` does not read it and a test covers that | An end-to-end assertion on core totals | Add with the completion work |
| G32.20 | A fresh browser test passes M13 with no seed: it follows the dashboard start card and chapter assessment link, checks the open form, completes one lesson, checks all 20 self-check boxes, submits wrong and blank exact answers for 0/100 `CRITICAL_ERROR` with reference answers hidden, retries with ten exact answers for 20/20 parts and a pending pass, completes the last lesson and reads the reconciled `passedAt`; the M13 pass unlocks M14. A second test checks the locked M14 page, passes M13 through the interface, then passes M14 the same way. A third fresh M13 test checks three attempts expose reference answers only after the third, a forged-import test confirms current progress stays unchanged, and dashboard tests check the next incomplete lesson link, the assessment link when all written lessons in a reviewed module are done, the empty M15 skip after an M14 pass and the clear state when no written module remains. Run start and resume, chapter reset and course restart have jsdom tests in `ProgressContext.test.tsx` and `RunControls.test.tsx` with confirmation, focus, Escape and cancel checks; Chromium tests cover Settings restart and chapter reset with cancel, Escape, focus, result messages, stored archive fields and archived progress in the dashboard run history after reload | Selector assignments and full curriculum coverage; a browser check that drafts survive reset and restart | Add assignment persistence, then the artifact links |
| G32.21 | `npm run typecheck`, `npm test`, `npm run validate:content` and `npm run build` pass | The existing gates are not all passing | Continue the gate work |
