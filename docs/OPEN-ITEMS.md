# Open items

Ordered by what blocks the most work. An item is closed only with evidence.

| ID | Item | Why it matters | Blocked by |
|---|---|---|---|
| OI-001 | Verbatim owner specification is not in `docs/spec/` yet | Gate G20 needs a versioned copy; requirement IDs cite it | Owner to drop the file in; hash goes in `docs/REQUIREMENTS.md` |
| OI-002 | IndexedDB adapter missing; `localStorage` only | Spec §7 prefers IndexedDB with feature detection | — |
| OI-003 | Content for modules 02 to 43 and the 12 capstones | Gate G03 needs no placeholders | Chapter template review (OI-004) |
| OI-004 | Chapter template is applied to two lessons only | Every later chapter copies it; a defect multiplies | Editorial review; content now checked by schema v1 |
| OI-005 | No grading engine, so no module can reach PASSED | Gating proof is partial: no module can pass | Assessment design review |
| OI-006 | TypeScript laboratory, compiler diagnostics in the browser | Gates G09, G10 | Bundle-size measurement |
| OI-007 | Execution sandbox and threat model | Gates G15 | iframe vs Worker prototype |
| OI-008 | Diagram engine and categorical editor | Gate G08 | Typed IR design |
| OI-009 | Requirements workbench is a page stub | Gate G13 | IR from OI-008 |
| OI-010 | Contrast and screen-reader audit | Gate G18 | — |
| OI-011 | Official reference matrix with versions and dates | Spec §4 | — |
| OI-012 | Audit handoff `docs/AUDIT-HANDOFF.md` | Gate G20 | Nothing to hand off until more exists |
| OI-013 | Lesson content is bundled in the app; size not measured at full course size | 43 modules of JSON can push the offline single file past the budget | Content volume from OI-003 |
