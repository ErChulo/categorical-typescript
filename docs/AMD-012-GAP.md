# AMD-012 gap matrix

Baseline: AMD-012 revision 1.0, gate G32. This file records what exists, what is missing and what
blocks each subgate. It claims no pass. The gate rows live in `docs/ACCEPTANCE-GATES.md`, and the
requirements are R-T01 to R-T21 in `docs/REQUIREMENTS.md`.

Inspected on 2026-12-16 at commit `dbee5ff`, with these changes in the working tree.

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
- Progress schema 4 adds course runs, the active run, archived runs, and capstone attempt history and pass evidence, with migrations from versions 1, 2 and 3. One shared capstone gate requires a reviewed capstone assessment and a stored passing capstone attempt; the app registers no capstone assessment, so no capstone can pass in the browser.
- The bank holds twelve verified M13 and M14 items. The reviewed M13 and M14 pages grade them
  directly, and `markModulePassed` is called after a passed attempt. M13 is the reviewed pilot
  entry with no module prerequisite, so the fresh E2E M13 path reaches the assessment with no
  seed; the M14 path checks the lock, passes M13 through the interface, then passes M14. The selector has no real assignment yet, and
  no capstone can pass in the browser.
- No learner interface uses the selector. There is no run history, no assignment persistence in the
  browser, no attempt ID in the grading flow, and no reset or restart action; the two browser paths
  cover assessment retry and module pass only.
- Subgate status: no `PASS`. G32.02, G32.04, G32.05, G32.06, G32.08, G32.09, G32.16, G32.18,
  G32.19, G32.20 and G32.21 are `PARTIAL`; G32.07 is `NOT VERIFIED`; the rest are `NOT STARTED`.

## Subgate by subgate

| Subgate | Exists | Missing | Next step or blocker |
|---|---|---|---|
| G32.01 | Fixed worked examples are static lesson data and do not change between visits | A run trigger, an attempt trigger and a test that fixed examples stay stable across runs | Create the run on first start, then add the lifecycle test |
| G32.02 | `random.ts` with documented constants and test vectors; `selector.test.ts` proves identical input gives identical output | A check across Node and the browser runtime | Add the browser side when the selector reaches the page |
| G32.03 | The progress record survives reload | Any stored assignment, so there is nothing to restore | Persist assignments with the run |
| G32.04 | Eligibility filter: verified status, prerequisites against mastery, difficulty strata and objective coverage | Domain, environment and language fields in the bank item schema | Extend the bank schema, then the filter |
| G32.05 | Blueprint check covers count, the permitted difficulty levels, objective coverage and no repeat, with tests; it has no per-stratum minimum | A selector assignment in `AssessmentPage`; the M13 and M14 pages use their reviewed parts directly, and the bank has twelve items | Wire the selector to reviewed blueprints, then author with the bank |
| G32.06 | Bank validator and `check:bank` unchanged; the selector skips every non-verified item | Authored items; a seeded instance counter that shows inflation is impossible | Author the bank (OI-026), then add the counter test |
| G32.07 | None | Templates, parameter sets, oracles, boundary cases and validation evidence | Author templates under AMD-009 |
| G32.08 | Full novelty order with tests: unseen, then an unattempted variant of an attempted family, then least recently seen; no repeat inside one assignment | Run records for the seen and attempted lists: the selector takes both as inputs, and nothing in the app writes them | Persist exposure and attempted ids with the run |
| G32.09 | `insufficient-bank` and `blueprint-unmet` results, a bounded alternative count and tests | A visible, translated message | Show the result in the assessment page |
| G32.10 | Attempt records in the schema | Attempt IDs in the grading flow; the existing history is keyed by variant | Migrate the attempt flow, then test retry and resume |
| G32.11 | Chapter-cycle records in the schema | A reset action, archive of the cycle and re-evaluation of dependent mastery | Build the reset flow with confirmation |
| G32.12 | Run and archive records in the schema | A restart action that keeps projects, history and preferences | Build the restart flow |
| G32.13 | None | Cancellation, double-click, concurrent-tab and interrupted-write tests | Add after the actions exist |
| G32.14 | A `practice` purpose in the selector | A weak-concept policy and the additional-practice action | Define the policy, then the action |
| G32.15 | Bank prompts are bilingual data; item ids are language-neutral | Any assignment shown in the interface | Add the bilingual check with the page |
| G32.16 | Strict schema validation and migrations from versions 1, 2 and 3 to version 4, with tests; synthetic capstone attempts and passes round-trip through serialization and export/import | Certificates and assignments in the export file; import of a run; a real reviewed capstone assessment (the attempt screen path is covered only with a test-only reviewed C01 definition) | Extend `parseAppImport` in the storage step |
| G32.17 | None | Authored variants and an editorial equivalence review | Author and review (OI-026) |
| G32.18 | The offline single-file build exists and needs no network | The lifecycle to test offline | Test after the actions exist |
| G32.19 | The Excel track stays outside `COURSE_MODULES`; `completion.ts` does not read it and a test covers that | An end-to-end assertion on core totals | Add with the completion work |
| G32.20 | A fresh browser test passes M13 with no seed: it follows the dashboard start card and chapter assessment link, checks the open form, completes one lesson, checks all 20 self-check boxes, submits wrong and blank exact answers for 0/100 `CRITICAL_ERROR` with reference answers hidden, retries with ten exact answers for 20/20 parts and a pending pass, completes the last lesson and reads the reconciled `passedAt`; the M13 pass unlocks M14. A second test checks the locked M14 page, passes M13 through the interface, then passes M14 the same way. A third fresh M13 test checks three attempts expose reference answers only after the third, a forged-import test confirms current progress stays unchanged, and dashboard tests check the next incomplete lesson link, the assessment link when all written lessons in a reviewed module are done, the empty M15 skip after an M14 pass and the clear state when no written module remains | Resume, reset, restart, selector assignments and full curriculum coverage | Add assignment persistence and the missing run actions |
| G32.21 | `npm run typecheck`, `npm test`, `npm run validate:content` and `npm run build` pass | The existing gates are not all passing | Continue the gate work |
