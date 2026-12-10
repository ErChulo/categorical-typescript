# Traceability matrix

Requirement ID to source, code and check. Keep this file current when you change behaviour.

| Requirement | Source | Code | Check |
|---|---|---|---|
| R-A03 synthetic data only | `docs/CURRICULUM-COVERAGE.md`, lesson content | `apps/web/src/content/lessons/m01.l1.json` | Editorial review; fixtures carry a fiction label |
| R-A04 no LLM, no network | `AGENTS.md` rule 5 | whole tree | `code_search` for `fetch(`, `XMLHttpRequest`, `openai`, `anthropic` returns no runtime use |
| R-A05 static build | `vercel.json` | `apps/web/vite.config.ts` | `npm run build` writes static files only |
| R-B01 85 modules covered | `docs/CURRICULUM-COVERAGE.md` | `packages/course-core/src/curriculum.ts` | `curriculum.test.ts` "covers all 85 baseline modules" |
| R-B02 acyclic graph | `validateCurriculum` | `packages/course-core/src/validation.ts` | `validation.test.ts` |
| R-B03 chapter template | `docs/CONTENT-SCHEMA.md` | `packages/course-core/src/content.ts` | `npm run validate:content`; `content.test.ts` in core and web |
| R-C01 shell routes | `apps/web/src/App.tsx` | same | Manual: each route renders |
| R-C02 language keeps work | ADR 0002 | `apps/web/src/i18n/LanguageProvider.tsx` | Manual: switch language after marking a lesson |
| R-C03, R-C04 theme and focus | `apps/web/src/styles.css` | same | Manual; contrast audit pending |
| R-D01 versioned record | ADR 0003 | `packages/course-core/src/progress.ts` | `progress.test.ts` "rejects unknown schema version" |
| R-D03 import validation | `packages/course-core/src/schema.ts` | `apps/web/src/state/ProgressContext.tsx` | `progress.test.ts` corrupted input; `SettingsPage.tsx` shows the error |
| R-D04 IndexedDB and fallback | ADR 0006 | `apps/web/src/storage/progressStore.ts` | `progressStore.test.ts` covers each backend and the migration |
| R-D06 reset needs confirmation | `SettingsPage.tsx` | same | Manual |
| R-E04 attempt history | `docs/GRADING.md`, ADR 0007 | `packages/course-core/src/progress.ts`, `apps/web/src/pages/AssessmentPage.tsx` | `progress.test.ts` stored attempts and migration; `progressStore.test.ts` save and load |
| R-G01 workbench storage | ADR 0007 | `apps/web/src/pages/WorkbenchPage.tsx`, `apps/web/src/storage/workbenchStore.ts` | `workbenchStore.test.ts` |
| R-G02, R-G03 annotation and stale mark | §6 | `packages/course-core/src/workbench.ts` | `workbench.test.ts` stale cases |
| R-E01, R-E02 gating | `packages/course-core/src/progress.ts` | same | `progress.test.ts` "locks a module until prerequisites pass" |
| R-F01 hosted build | `vercel.json` | `apps/web/dist` | `npm run build` |
| R-F02 offline file | ADR 0004 | `vite.config.ts` offline mode | `npm run build:offline`, one `index.html`, no `src=` or `href=` to remote hosts |
| R-H01 reproducibility | `package-lock.json` | root | `npm ci` on a clean checkout |
| R-H02 pure core | ADR 0001 | `packages/course-core` | No React or DOM import in that package |
