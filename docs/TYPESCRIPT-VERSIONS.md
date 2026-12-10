# TypeScript version policy

Status: phase 1 of AMD-001 is in the tree. The manifest, the check command, the upgrade command,
the build-time agreement check, the version panel and the feature inventory exist. CI monitoring
(G21.11), the embedded compiler (G21.04) and the Playground export (G21.15) do not.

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

`freshnessDays` is 30. A maintainer runs the check at least once a month; CI will run it later
(G21.11 is not built).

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

- Target and installed compiler: TypeScript 5.9.3.
- Latest stable seen on the npm registry: 7.0.2, checked 2026-12-10T15:32:13.400Z.
- Panel status: **Update available**. The upgrade is booked as OI-024 and is not part of phase 1.

## Not built

- CI monitoring (G21.11) and the scheduled check.
- The embedded compiler in the browser, so the three-way comparison of installed, embedded and
  curriculum versions (G21.04) is two-way today.
- Playground export (G21.15).
- A tested rollback procedure (G21.16).
