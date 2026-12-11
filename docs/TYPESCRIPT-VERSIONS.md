# TypeScript version policy

Status: phase 1 of AMD-001 is in the tree. The manifest, the check command, the upgrade command,
the build-time agreement check, the version panel and the feature inventory exist. The CI monitor has
also run green on demand (G21.11). The embedded compiler (G21.04) and the Playground export
(G21.15) do not exist.

## One manifest

`version.json` at the repository root is the only place that records version facts. The app
imports it; the scripts read it; the build refuses to run when it disagrees with the tree.

| Field | Meaning |
|---|---|
| `schemaVersion` | Manifest shape. Only 1 is accepted. |
| `applicationVersion` | SPA release. Must equal the root `package.json` version. |
| `curriculumVersion` | Curriculum release. |
| `targetVersion` | The TypeScript version the course teaches. |
| `compilerVersion` | Last compiler the manifest was checked against. Must equal the installed compiler. |
| `latestKnownVersion` | Last stable release seen on the npm registry. |
| `verifiedAt` | UTC timestamp of that registry check. |
| `verifiedAgainst` | Registry URL used for the check. |
| `nodeVersion` | Supported Node.js baseline. |
| `ecmaTarget` | ECMAScript target. Must match `tsconfig.base.json`. |
| `releaseNotesUrl` | Official release notes. |
| `featuresFile` | Feature inventory path. |
| `freshnessDays` | A check older than this needs a new one. |

The manifest is data, not a claim. `npm run verify:version` fails the build when the installed
compiler, the three exact pins, the application version or the ECMAScript target disagree with it.

## Freshness and status

`freshnessDays` is 30. A maintainer runs the check at least once a month. GitHub Actions runs it
every Monday and on demand (`.github/workflows/typescript-monitor.yml`): the run summary shows the
pinned and latest stable versions, and the run fails when a newer stable release exists or the
lookup fails. A failed run is a signal, not a broken build, and nothing is published by the
workflow. The same run has a second job: it re-hashes every stored source snapshot and runs
`validate:provenance`, so a changed or missing snapshot fails the weekly run too. A manual run on
2026-12-10 (run 48644803703) passed both jobs. The Monday schedule has not fired yet.

When a run fails on a newer release, the next steps are in `docs/SOURCE-UPDATE.md`, not in this
file. `npm run sources:update -- <version>` and the `source-update` workflow write the checklist:
the release evidence, the corpus comparison, the bilingual update and the full revalidation.

The panel shows one of five phrases, in both languages, in this order of precedence:

| Status | When | English | Spanish |
|---|---|---|---|
| `MISMATCH` | compiler and target differ | Version mismatch | Incompatibilidad de versiones |
| `OFFLINE` | single-file build | Offline — last verified version | Sin conexión — última versión verificada |
| `UPDATE_AVAILABLE` | a newer stable release is known | Update available | Actualización disponible |
| `VERIFICATION_REQUIRED` | no check, or older than 30 days | Verification required | Verificación requerida |
| `UP_TO_DATE` | all agree and the check is fresh | Up to date | Actualizado |

The rules live in `packages/course-core/src/version.ts` and have tests. An unreadable timestamp
counts as `VERIFICATION_REQUIRED`. The panel never shows an unverified value as current.

## Commands

```bash
npm run typescript:check              # compare the pin with the npm registry, report only
npm run typescript:check -- --write   # record latestKnownVersion and verifiedAt in version.json
npm run typescript:upgrade -- 7.0.2 --dry-run   # print the plan, change nothing
npm run typescript:upgrade -- 7.0.2             # mechanical upgrade and checks
npm run verify:version                # build-time agreement check
```

`typescript:check` exits non-zero when the lookup fails. A failure is never reported as currency.

`typescript:upgrade` verifies the release exists on the registry, moves the three exact pins,
refreshes the lockfile, runs `verify:version`, `typecheck`, `test`, `validate:content` and `build`,
updates the manifest and writes `docs/version-reports/typescript-<version>.md`. It stops on the
first failed check and leaves the manifest alone. The report says which manual steps were not
performed:

- reading the release notes for breaking changes, new features and deprecations;
- updating lessons, examples, exercises and tests;
- updating the feature inventory and the changelog;
- owner approval before publication.

A script cannot attest that a human reviewed content, so it does not.

## Feature inventory

`docs/typescript-features.json` maps each feature to its introduction version, its chapter, its
prerequisites, its examples, its tests and both languages. `status` is `planned`, `used` or
`excluded`. An exclusion carries the reason. Module 01 teaches the shell, so every current entry is
planned.

## Current state

- Target and installed compiler: TypeScript 7.0.2.
- Latest stable seen on the npm registry: 7.0.2, checked 2026-12-10T15:38:54Z.
- Panel status: **Up to date**.
- The upgrade ran on 2026-12-10 with `npm run typescript:upgrade -- 7.0.2`. Every mechanical check
  passed; the report is `docs/version-reports/typescript-7.0.2.md`.
- The 7.0 announcement (2026-07-08) was read. It makes the 5.x deprecations hard errors and turns
  `strict`, `module: esnext`, `types: []` and `rootDir: ./` into defaults. `tsconfig.base.json`
  sets `strict`, `module`, `moduleResolution`, `target` and `types` explicitly, so the tree
  compiled with no diagnostic and no source change.
- `npm run typescript:check` also reports whether the installed package ships a browser compiler
  entry or a WebAssembly build. On 2026-12-11 it reported no browser entry and no `.wasm` file for
  7.0.2, which is the evidence for OI-035. ADR 0014 uses that output as the only trigger to reopen
  the item.
- No lesson contains TypeScript syntax yet, so no lesson text needed a version change.
- TypeScript 7.1 is at release candidate (2026-12-04). It is not stable, so the registry still
  reports 7.0.2 as the latest stable release.

## Not built

- The embedded compiler in the browser, so the three-way comparison of installed, embedded and
  curriculum versions (G21.04) is two-way today. ADR 0014 records why: TypeScript checks stay on
  the Node side with the pinned compiler, and a browser compiler enters only when the
  `typescript:check` probe finds one.
- Playground export (G21.15).
- A tested rollback procedure (G21.16).
