# Audit handoff

For a person or an agent who did not build this course and must check it. Start from a clean clone.

## 1. What to check

| Claim | Evidence |
|---|---|
| The course teaches: rule in prose → predicates → types → functions → tested code | `docs/ADR/0027-owner-release-v1.md`, `apps/web/src/content/lessons/` |
| Each requirement has a status | `docs/REQUIREMENTS.md`, `docs/ACCEPTANCE-GATES.md` |
| Each lesson claim has a source | `sources/manifest.json`, `docs/PROVENANCE.md` |
| Each exercise has a class | `docs/EXERCISE-INVENTORY.md` |
| Foreign code cannot leave the sandbox | `docs/ADR/0030-compiler-and-sandbox-in-the-page.md`, `tests/e2e/compiler.spec.ts` |
| What is not done | `docs/OPEN-ITEMS.md` |

ADR 0027 has priority over the specification and the amendments.

## 2. How to run it

```bash
git rev-parse HEAD HEAD^{tree}     # write both in your report
npm ci
npm run typecheck
npm test
npm run validate:content
npm run check:bank
npm run sources:fetch              # hashes of the snapshots
npm run build                      # also verify:version and validate:provenance
npm run build:offline
npx playwright install chromium && npm run test:e2e
```

Report the exit code of each command. A command that you did not run is NOT VERIFIED, not PASS.

## 3. Where the evidence is weak

- Agents wrote and reviewed the lessons, the assessments, the Spanish text and this file. No human
  expert reviewed them.
- The first agent session did not save the original specification (OI-001). Nobody can compare the
  requirements with it.
- A source record shows that a page was stored. It does not show that the page is the best source.
- The client has the answers. A person who controls the browser can make a false record.
- The Excel formulas never ran in Excel (OI-036).
- No real device and no screen reader were used (OI-010, OI-031, OI-038).
- The sandbox tests of the workbench ran in Chromium only.
- `typescript/sync` and `typescript/wasm` are new, and Microsoft calls the WebAssembly package experimental.

## 4. Good first attacks

1. Select ten lesson claims at random and read their snapshots.
2. Compute three assessment answers by hand from the prose rule only.
3. Import a workbench project that you wrote to break the page.
4. Read three lessons in Spanish and compare the meaning with the English text.
