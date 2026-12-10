# Open items

Ordered by what blocks the most work. An item is closed only with evidence.

| ID | Item | Why it matters | Blocked by |
|---|---|---|---|
| OI-001 | Verbatim owner specification is not in `docs/spec/` yet | Gate G20 needs a versioned copy; requirement IDs cite it | Owner to drop the file in; hash goes in `docs/REQUIREMENTS.md` |
| OI-002 | IndexedDB adapter missing; `localStorage` only | Spec §7 prefers IndexedDB with feature detection | — |
| OI-003 | Content for modules 02 to 43 and the 12 capstones | Gate G03 needs no placeholders | Chapter template review (OI-004); provenance pipeline (OI-019) |
| OI-004 | Chapter template is applied to two lessons only | Every later chapter copies it; a defect multiplies | Editorial review; content now checked by schema v1 |
| OI-005 | No grading engine, so no module can reach PASSED | Gating proof is partial: no module can pass | Assessment design review |
| OI-006 | TypeScript laboratory, compiler diagnostics in the browser | Gates G09, G10; G22.06, G22.07 and G23.08 need it | Bundle-size measurement |
| OI-007 | Execution sandbox and threat model | Gates G15 | iframe vs Worker prototype |
| OI-008 | Diagram engine and categorical editor | Gate G08 | Typed IR design |
| OI-009 | Requirements workbench is a page stub | Gate G13 | IR from OI-008 |
| OI-010 | Contrast and screen-reader audit | Gate G18 | — |
| OI-011 | Official reference matrix with versions and dates | Spec §4; replaced by the source manifest (OI-018) | — |
| OI-012 | Audit handoff `docs/AUDIT-HANDOFF.md` | Gate G20 | Nothing to hand off until more exists |
| OI-013 | Lesson content is bundled in the app; size not measured at full course size | 43 modules of JSON can push the offline single file past the budget | Content volume from OI-003 |
| OI-014 | Lesson 1.3 and later content is on hold | AMD-002 forbids content without provenance. Writing first means rewriting or quarantining later | Provenance pipeline (OI-019) |
| OI-018 | No source manifest, acquisition script or local snapshots | G22.01, G22.02, G22.11; nothing can be cited | — |
| OI-019 | No provenance validation command and no CI gate | G22.03, G23.01; a missing citation cannot fail the build | OI-018 |
| OI-020 | No Sources panel and no offline source index | G22.10; the learner cannot see where a claim comes from | OI-018 |
| OI-021 | No exercise classification map or inventory | G23.01, G23.06; mixed modules are unclassified | OI-018 |
| OI-022 | Two modules do not fit a single class: M05 (JavaScript runtime) and M33 to M37 (requirements method) | AMD-003 has four classes; a wrong default becomes wrong provenance | Owner decision, or a written policy choice |
| OI-023 | No CI workflows at all | G21.11, G22.12, G23.08; nothing runs on a schedule or on push | — |

## Closed

| ID | Item | Closed | Evidence |
|---|---|---|---|
| OI-015 | Version manifest and compiler consistency check | 2026-12-10 | `version.json`, `scripts/verify-version.mjs`, run by every build. The embedded compiler is still open as OI-006 |
| OI-016 | Version panel and bilingual version status | 2026-12-10 | `apps/web/src/components/VersionPanel.tsx`, footer line in `Layout.tsx`, five phrases in both dictionaries |
| OI-024 | TypeScript upgrade from 5.9.3 to 7.0.2 | 2026-12-10 | `npm run typescript:upgrade -- 7.0.2`; all checks passed; `docs/version-reports/typescript-7.0.2.md` |
| OI-017 | Lesson schema v2: version metadata, classification, origin and source references | 2026-12-10 | `packages/course-core/src/content.ts` at version 2; both lesson files migrated as `EX-002` drafts; tests for the provenance and version rules; `docs/CONTENT-SCHEMA.md` |
