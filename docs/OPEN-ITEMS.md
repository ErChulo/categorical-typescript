# Open items

Ordered by what blocks the most work. An item is closed only with evidence.

| ID | Item | Why it matters | Blocked by |
|---|---|---|---|
| OI-001 | Verbatim owner specification is not in `docs/spec/` yet | Gate G20 needs a versioned copy; requirement IDs cite it | Owner to drop the file in; hash goes in `docs/REQUIREMENTS.md` |
| OI-003 | Content for modules 02 to 43 and the 12 capstones | Gate G03 needs no placeholders | Chapter template review (OI-004); provenance pipeline (OI-019) |
| OI-004 | Chapter template is applied to two lessons only | Every later chapter copies it; a defect multiplies | Editorial review; content now checked by schema v1 |
| OI-006 | TypeScript laboratory, compiler diagnostics in the browser | Gates G09, G10; G22.06, G22.07, G23.08, G24.05 and G24.10 need it. AMD-004 places it before the generation phase, with a fallback when Workers and WebAssembly are missing. The command front end (`compiler.ts`) and the exercise check (`exercise.ts`) run in the page today, with no Worker and no WebAssembly; the TypeScript part needs a browser compiler (OI-035, ADR 0014) | Bundle-size measurement, then the TypeScript compiler in the browser |
| OI-007 | Execution sandbox and threat model | Gates G15 | iframe vs Worker prototype |
| OI-008 | Canonical diagram IR and visual workbench | Gates G08, G24.03, G24.04 and G24.11; the workbench has the requirement and annotation stages only | ADR 0008 and ADR 0009; the IR comes before any editor |
| OI-009 | Requirements workbench covers two of seven stages | Gate G13; predicates, model, types, code, tests, prompt generation and import are missing | IR from OI-008 |
| OI-010 | Contrast and screen-reader audit | Gate G18, RL13 | — |
| OI-012 | Audit handoff `docs/AUDIT-HANDOFF.md` | Gate G20 | Nothing to hand off until more exists |
| OI-013 | Lesson content is bundled in the app; size not measured at full course size | 43 modules of JSON can push the offline single file past the budget | Content volume from OI-003 |
| OI-014 | Lesson 1.3 and later content is on hold | AMD-002 forbids content without provenance. Writing first means rewriting or quarantining later | Provenance pipeline (OI-019) |
| OI-021 | No exercise classification map or inventory | G23.01, G23.06; mixed modules are unclassified | Exercise inventory pass |
| OI-025 | The PowerShell equivalents in lessons 1.1 and 1.2 have no source record, and no lesson has an editorial review | G23.03, G22.08; a named command without a citation is unverified | Editorial pass |
| OI-026 | No exercise bank, reference solutions or reviewed assessment | R-B04, R-J14; the screen grades and stores practice attempts, but no module can pass in the browser | Editorial review (OI-004) |
| OI-027 | A stored progress record that fails its schema is written over by the next save | The page loads the valid localStorage copy when IndexedDB text is rejected; when both copies fail, the fresh record replaces the bad text with no export step | Keep-and-export flow for a rejected record |
| OI-022 | Two modules do not fit a single class: M05 (JavaScript runtime) and M33 to M37 (requirements method) | AMD-003 has four classes; a wrong default becomes wrong provenance | Owner decision, or a written policy choice |
| OI-028 | The source update workflow has never run, and the manifest holds no TypeScript record | G22.12; the report can name the steps, but steps 1 to 4 have no corpus to work on | One run of `source-update.yml` plus a TypeScript record: release notes, changed documentation, an official test file |
| OI-034 | A bare command word on its own line, such as `pwd`, gets no token from the Bash stream mode | G25.01 is met, but one common command looks unhighlighted; the mode marks a word only in a longer line | Accept it as a stream-mode limit, or add a small post-rule for a lone word |
| OI-031 | The browser suite covers Chromium only | G24.04, G24.10, G25.07 and D04 need one across Chromium, Firefox and WebKit. `@playwright/test` 1.66.0 is a dev dependency with 29 Chromium tests: ten smoke tests in `tests/e2e/smoke.spec.ts` and the 15-size matrix, language, theme, orientation and panel tests in `tests/e2e/responsive.spec.ts` (`npm run test:e2e`). The `browser` job in `.github/workflows/ci.yml` installs Chromium with its system libraries and runs the suite on every CI run (push to `main`, pull request, manual start); run 48811928838 passed all 28 tests on 2026-12-11. This container has no browser system libraries by default; a temporary extraction runs the suite locally. No Firefox or WebKit project | Firefox and WebKit projects |
| OI-035 | The pinned TypeScript 7.0.2 package has no browser compiler API | The package exports `unstable/ast` and the native CLI only, so a TypeScript exercise cannot be type-checked in the page; the course's own command front end is the only compiler that runs there. **Decided 2026-12-11 (ADR 0014): TypeScript checks stay on the Node side with the pinned compiler; the page labels its own command front end and claims no type check.** The item reopens only when `npm run typescript:check` reports a browser entry or a `.wasm` file; `WebAssembly: unknown` means the walk was cut short, so raise the limit in `scripts/package-files.mjs` and run again | A browser build in a future pinned release |
| OI-036 | The Excel target has never run | G31.09 to G31.12; the composition slice is candidate text with four unit tests | Owner-run verification package in Microsoft 365, Office Scripts and a macro-capable Excel |
| OI-037 | The Excel track has 15 planned modules and no practice items | G31.03; only the XL04 slice exists | Source records, then author in pathway order |
| OI-038 | No responsive viewport matrix or audit exists | RL03, RL05, RL12, RL13 and RL15; `--max: 75rem` still caps the shell | `docs/RESPONSIVE-LAYOUT-AUDIT.md` and the 15-size Chromium matrix now exist; Firefox and WebKit, touch, contrast and offline comparison remain open |
| OI-032 | Lesson 1.1 is rewritten, and a stored completion must not certify old material | G24.01 and D02; a rewrite must not erase unaffected progress or silently keep a pass | Objective hash per lesson, progress schema 3, migration tests (ADR 0013) |

## Closed

| ID | Item | Closed | Evidence |
|---|---|---|---|
| OI-020 | No Sources panel and no offline source index | 2026-12-11 | `/:lang/sources` lists all 16 manifest records, grouped by document, with the licence notice; every lesson shows its `sourceRefs` with the claim, citation, panel link and official link; the index and excerpts are in the bundle. `packages/course-core/src/sources.ts` has 10 tests; the CI browser job passed run 48774889682. The snapshot bytes are named, not rendered |
| OI-002 | IndexedDB adapter missing; `localStorage` only | 2026-12-10 | `apps/web/src/storage/progressStore.ts` with ADR 0006; IndexedDB primary, probed `localStorage` fallback, memory last, one-time migration; `progressStore.test.ts` |
| OI-029 | No maintained JSONC grammar exists in the packages the app uses | 2026-12-10 | `apps/web/src/highlight/jsonc.ts`, a local stream language; `highlight.test.ts` covers the six ADR 0011 cases, including malformed input |
| OI-030 | CodeMirror 6 and its grammars are not installed, and the offline file must stay small | 2026-12-10 | Every grammar is bundled from `node_modules`. The hosted bundle is 839.12 kB (275.52 kB gzip); the offline single file is 860.61 kB (280.77 kB gzip) |
| OI-033 | No place to store an exercise answer or code, and no export for it | 2026-12-10 | `ct.code.v1` in IndexedDB, localStorage fallback; the export file carries progress and drafts (`parseAppImport`); `codeStore.test.ts`, `code.test.ts`, `ExerciseEditor.test.tsx` |
| OI-015 | Version manifest and compiler consistency check | 2026-12-10 | `version.json`, `scripts/verify-version.mjs`, run by every build. The embedded compiler is still open as OI-006 |
| OI-016 | Version panel and bilingual version status | 2026-12-10 | `apps/web/src/components/VersionPanel.tsx`, footer line in `Layout.tsx`, five phrases in both dictionaries |
| OI-024 | TypeScript upgrade from 5.9.3 to 7.0.2 | 2026-12-10 | `npm run typescript:upgrade -- 7.0.2`; all checks passed; `docs/version-reports/typescript-7.0.2.md` |
| OI-017 | Lesson schema v2: version metadata, classification, origin and source references | 2026-12-10 | `packages/course-core/src/content.ts` at version 2; both lesson files migrated as `EX-002` drafts; tests for the provenance and version rules; `docs/CONTENT-SCHEMA.md` |
| OI-011 | Official reference matrix with versions and dates | 2026-12-10 | Replaced by `sources/manifest.json`, which records publisher, edition, date, revision and hash per source |
| OI-018 | No source manifest, acquisition script or local snapshots | 2026-12-10 | `sources/manifest.json`, 16 stored snapshots with SHA-256, `scripts/sources-fetch.mjs`, `docs/PROVENANCE.md` |
| OI-019 | No provenance validation command and no CI gate | 2026-12-10 | `npm run validate:provenance` resolves all 19 lesson references, runs before every build, and runs in the monitor job (OI-023 closed) |
| OI-023 | CI workflows existed without a run result | 2026-12-10 | CI run 48644229583 passed on `a7abfac`. Monitor run 48644803703 passed both jobs from a manual start: version currency, snapshot hashes, provenance. The source update workflow now exists (OI-028) and the compiler tests (G23.08) stay open |
| OI-005 | No grading engine | 2026-12-10 | `packages/course-core/src/grading.ts`: 90/100, five 20-point parts, no critical error, no pass without evidence, three variants; `markModulePassed` is the only path to PASSED; tests in `grading.test.ts` and `progress.test.ts` |
