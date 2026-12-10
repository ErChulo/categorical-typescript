# Source update

Status: phase 7. The monitor detects the two signals. This file says what a maintainer does next.

The weekly monitor (`.github/workflows/typescript-monitor.yml`) fails on three things: a newer
stable TypeScript release, a changed or missing source snapshot, and a lookup that did not answer.
A red run is a signal, not a fix. No workflow retrieves, rewrites or publishes content, because
those are review decisions (AMD-002 §8, AMD-001 VER-009).

## Signals

| Signal | What it means | First action |
|---|---|---|
| `TypeScript update available` | The registry has a stable release newer than the pin in `version.json` | Path A, step 1 |
| `Source snapshot changed or missing` | Stored bytes differ from `sources/manifest.json`, or a file is gone | Path B |
| `Lookup failed` | The npm registry did not answer | Re-run the monitor. Currency is unknown until it answers |
| `Provenance check failed` | A reference, a manifest field or a licence record does not resolve | Run `npm run validate:provenance` and read the failed line |

## Start the checklist

Before Path A, write the plan:

```bash
npm run sources:update -- --version 7.1.0 --note "monitor run 1234 failed"
```

The command imports the report builder from `packages/course-core/src/sourceUpdate.ts`, so Node.js
strips the types on the fly. Node 22.11 to 22.17 need the `--experimental-strip-types` flag for
that; the npm script passes it, so the command runs on the oldest Node version that `engines`
allows. Call the npm script, not `node scripts/sources-update.mjs`: without the flag, Node 22.11
fails with `ERR_UNKNOWN_FILE_EXTENSION`. Node 22.18 and newer strip types by default.

CI runs the same command on Node 22.11.0, the oldest version that `engines` allows, and checks that
the report holds eight unticked steps. A change that breaks the command on the floor turns that job
red.

The command reads `version.json`, the feature inventory, the lesson files and the source manifest.
It writes `docs/version-reports/source-update-7.1.0.md` and prints where it went. The report holds
the eight steps, the features the release can touch, the lessons that use them, and whether a
TypeScript source record exists at all. It is a plan, not evidence: the boxes start empty, and only
the maintainer ticks them.

The same report can come from GitHub: Actions → **Source update** → **Run workflow**, with the
version and a reason. The workflow writes the report to the run summary, keeps it as an artifact,
and warns when the manifest holds no TypeScript record. It makes no network call, edits no file and
publishes nothing.

## Path A: a new stable release

1. **Record the evidence.** Add the official release notes, each changed documentation page and the
   relevant official test file to `sources/manifest.json`, with a snapshot, a SHA-256 and the
   licence notice. Then run `npm run sources:fetch -- --write`.
2. **Compare the corpus.** Read the new records against the old ones. List every claim that moved,
   changed or vanished. A claim that lost its source is blocked, not kept.
3. **Identify the affected items.** Start from the features and lessons in the report, then add
   what the comparison found.
4. **Update both languages** (English and Spanish), the feature inventory in
   `docs/typescript-features.json`, the compiler options, and each lesson's `version.minimum`.
5. **Run the mechanical upgrade:**
   ```bash
   npm run typescript:upgrade -- 7.1.0
   npm run validate:provenance
   npm run sources:fetch
   ```
   The upgrade command moves the three pins, refreshes the lockfile, runs the four checks and writes
   `docs/version-reports/typescript-7.1.0.md`. It does not review content.
6. **Write the compatibility report** and update `version.json`, `CHANGELOG.md`,
   `docs/ACCEPTANCE-GATES.md`, `docs/REQUIREMENTS.md` and `docs/OPEN-ITEMS.md` with the run and the
   evidence.
7. **Keep history.** Leave the old snapshots and the old manifest records in place. Do not rewrite
   what an earlier attempt cited.
8. **Get owner approval before a publish.** A green build is not an approval. The learner is not
   responsible for the corpus.

## Path B: a changed or missing snapshot

1. Read the failing log line. It names the source id and the hash it computed.
2. Decide which side is right:
   - The stored bytes moved by accident: restore them from the record's `snapshotUrl`, then check
     that the hash matches again.
   - The record is stale because the page changed: retrieve the page, store it, run
     `npm run sources:fetch -- --write`, and say why in the commit message.
   - A file is gone: `npm run sources:fetch -- --download` fetches it from the official URL, then
     from the Wayback Machine raw copy, and records which one answered.
3. Run `npm run validate:provenance`. A lesson reference that no longer resolves fails the check.
4. Read the lessons that cite the source. If a claim moved, fix both languages and record the change.
5. Run the four checks.

## Rules

- Never write a hash, a quotation, an anchor or a permission that you did not retrieve. Report the
  gap and block the affected content instead.
- A dependency update that compiles is not a content review. Steps 1 to 4 stay manual.
- Nothing publishes itself. The monitor and this workflow write no repository file.

## Related

- `docs/TYPESCRIPT-VERSIONS.md`: the pin, the status phrases, the upgrade command.
- `docs/PROVENANCE.md`: the manifest fields, the snapshots, the checks.
- `docs/amendments/AMD-001.md` VER-009 and VER-010, `docs/amendments/AMD-002.md` §8.
