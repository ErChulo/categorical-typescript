# TypeScript upgrade report: 7.0.2 to 7.1.2

- Date: 2026-12-25
- Registry check: https://registry.npmjs.org/typescript/7.1.2
- Result: all checks pass

`npm run typescript:upgrade -- 7.1.2` moved the pins and stopped at `verify:version`, because the script
did not update the version in `docs/typescript-features.json`. The script now does it. The checks below
ran one by one after that, in separate commands, and not from the script.

| Check | Result |
|---|---|
| `npm run verify:version` | pass |
| `npm run typecheck` | pass |
| Core tests | pass, 709 |
| Web tests, without the assessment evidence | pass, 347 |
| Assessment evidence: compiles and runs with 7.1.2 | pass, 411 |
| `npm run validate:content` | pass |
| `npm run build` and `npm run build:offline` | pass |

One content test failed first: the answer of lesson 2.1 was "Version 7.0.2". The lesson, its assessment
part and its bank item now say 7.1.2, which is what `npx --yes typescript@7.1.2 --version` prints.

## Manual review

- The release notes were read by an agent. See `source-update-7.1.2.md`.
- The feature inventory and the changelog are up to date.
- The owner did not approve a publication yet.
