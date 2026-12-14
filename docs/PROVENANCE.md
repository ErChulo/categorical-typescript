# Provenance

Status: phase 3, P2. Source records exist for lessons 1.1, 1.2, 2.1, 2.2, 3.1 to 3.3, 4.1, 4.2,
8.1, 9.1, 9.2, 10.1, 10.2, 11.1, 11.2, 12.1, 12.2, 13.1, 13.2 and 14.1. Every record for a
written lesson is cited by a lesson; `SRC-CTFP-EXPONENTIAL-ALGEBRA` is stored for lesson 14.2 and
is not cited yet. Lesson 9.1 cites
all four M09 records, lesson 9.2 cites the narrowing and quantifier records, lesson 10.1 cites the
category-theory and Object Types records, lesson 10.2 cites Object Types and both MDN JSON records,
lesson 11.1 cites the Everyday Types and TypeScript 4.9 records, lesson 11.2 cites the coproduct,
narrowing and literal-types records, lesson 12.1 cites the initial-object, terminal-object,
never and null/undefined records, lesson 12.2 cites the void, undefined, never and null/undefined
records, lesson 13.1 cites the exponential and function-type records, lesson 13.2 cites the
currying and function-type records, and lesson 14.1 cites the CCC, exponential and function-type
records.
`docs/CURRENT-STATE.md` gives the record, reference and page counts. The weekly monitor re-checks
the snapshot hashes and the records.

Every instructional item must name a source record before it is written (AMD-002). This document
describes the files, the checks and the limits.

## Files

- `sources/manifest.json` — the versioned source manifest. One record per retrieved section.
- `sources/snapshots/` — the bytes that were retrieved, stored unchanged.
- `scripts/sources-fetch.mjs` — checks the hashes, and can download a missing snapshot.
- `scripts/validate-provenance.mjs` — checks the manifest and every lesson reference. It runs
  before every build.
- `docs/SOURCE-UPDATE.md` — the steps to follow after the monitor fails, for a release and for a
  changed snapshot.
- `apps/web/src/pages/SourcesPage.tsx` — the Sources panel at `/:lang/sources`. It reads the
  manifest, groups the records by document and shows the publisher, section, edition, retrieval
  date, official link, short excerpt, attribution and licence notice in both languages. The index
  and the excerpts are in the bundle; the panel makes no network request. `packages/course-core/src/sources.ts`
  applies the same rules as the build check, so a broken record shows a problem message.
- Every lesson ends with a Sources for this lesson list. It joins `provenance.sourceRefs` to the
  manifest and shows each claim, the citation, a link to the record, the official link and the
  adaptation note. An id that the manifest does not hold stays visible as a problem.

## Record fields

| Field | Meaning |
|---|---|
| `id` | Stable id, `SRC-...`. A lesson reference names it. |
| `publisher` | Who published the source. |
| `title` | Document title. |
| `version` | Document edition or version, as shown on the page. |
| `url` | Official address, `https`. |
| `section` | Heading of the cited part. |
| `anchor` | URL fragment or page file that holds the section. |
| `revision` | `wayback-<timestamp>` when the snapshot came from the archive; `null` for a live page. |
| `retrievedAt` | Date of retrieval, `YYYY-MM-DD`. |
| `via` | `official-site` or `web-archive`. |
| `snapshotUrl` | Exact address that answered. |
| `snapshot` | Path of the stored bytes. |
| `sha256` | Hash of those bytes. |
| `method` | How the bytes were retrieved. |
| `license` | Id in `licenses`. |
| `attribution` | The notice the licence requires. |
| `concepts` | Concept ids that the section supports. |
| `excerpt` | Short text copied from the section. |

`licenses` holds the licence name, URL, redistribution status and the path and hash of the licence
text. Both manuals are under the GNU Free Documentation License 1.3, which permits copying with the
notice. The evidence is `sources/snapshots/license-gfdl-1.3.html`. The Node.js website pages use
the MIT License (`sources/snapshots/license-mit.txt`). The npm documentation uses CC BY 4.0: the
legal code is `sources/snapshots/license-cc-by-4.0.html`, and the grant in the documentation README
is `sources/snapshots/npm-docs-license-grant.txt`. The TypeScript page reuses `CC-BY-4.0-TS` and its
stored website licence. The category-theory PDF uses CC BY-SA 4.0, with the legal code at
`sources/snapshots/license-cc-by-sa-4.0.html`. The two MDN pages use CC BY-SA 2.5, with the legal
code at `sources/snapshots/license-cc-by-sa-2.5.html`.

## How a lesson reference resolves

A lesson stores `provenance.sourceRefs` as `{ sourceId, locator, supportedClaim }`.

The check fails when:

- `sourceId` is not in the manifest;
- `locator` is not the source's `section`, `anchor` or `url`;
- `supportedClaim` is empty;
- `status` is `verified` and there is no reference;
- `status` is `pending` and `reviewStatus` is not `draft`.

Today the lessons are `pending` drafts. Draft items cannot count toward a mastery gate, and no
graded assessment is published yet.

## Commands

```bash
npm run validate:provenance           # manifest, hashes, references
npm run sources:fetch                 # re-hash the stored snapshots, write nothing
npm run sources:fetch -- --write      # record hashes that changed
npm run sources:fetch -- --download   # fetch a missing snapshot
npm run build                         # runs validate:provenance first
```

`sources:fetch` uses no network unless `--download` is given. The download tries the official URL,
then the Wayback Machine raw copy, and records which one answered.

## Weekly check

`.github/workflows/typescript-monitor.yml` runs every Monday and on demand. Its `sources` job runs
`sources:fetch` and `validate:provenance` with no write step, puts both logs in the run summary and
fails the run on a changed hash, a missing snapshot, a dangling reference or a broken licence
record. A maintainer sees the red run in the Actions list; nobody has to remember the commands.
Run 48644803703 (2026-12-10) passed both steps.

## Retrieval on 2026-12-10

- 4 pages came from `www.gnu.org` directly.
- 12 pages came from the Wayback Machine because `www.gnu.org` did not answer from this machine.
  Each record names its `wayback-...` revision.
- The snapshots are byte-for-byte what the server sent, including the original HTML.

## Retrieval on 2026-12-12

- The module 02 records came from `nodejs.org` and `docs.npmjs.com` directly. No archive copy was
  needed. Three records share the package.json page.
- The Node.js website licence, the CC BY 4.0 legal code and the npm documentation grant came from
  their official addresses.
- The npm documentation index offers npm CLI 11.21.3. The environment pins npm 11.19.1, so a
  command that changed between the two needs its own check before a lesson uses it.

## Retrieval on 2026-12-12 for module 03

- The module 03 records came from `www.typescriptlang.org` and `nodejs.org` directly. No archive
  copy was needed. The last two are the TypeScript `noEmit` page and the Node.js
  `--enable-source-maps` section.
- The TypeScript website licence text, its GitHub API licence record and the Node.js core MIT
  notice were stored with their hashes. The API record is supporting acquisition evidence at
  `sources/snapshots/typescript-website-license-api.json`; the manifest evidence path is the
  licence text.
- The Node.js API page records v26.15.0. The environment runs Node 24.22.1; the module format rules
  used in lesson 3.3 were run on that version.

## Retrieval on 2026-12-12 for module 04

- The module 04 records came from `www.typescriptlang.org`, `nodejs.org` and `git-scm.com` directly.
  No archive copy was needed. The five Git manual pages are separate records.
- The Git project `COPYING` file is the GPL-2.0 evidence. The Git manual pages use that licence. The
  pages do not show one fixed version number, so the record names the retrieval date.
- The TypeScript page and the Node.js Learn and API pages reuse the module 03 licence records. The
  test runner page records v26.15.0. The commands ran on Node 24.22.1, Git 2.43.0 and TypeScript
  7.0.2.

## Retrieval on 2026-12-13 for module 10

- The category-theory PDF came from arXiv, and the Object Types page came from
  `www.typescriptlang.org`; both answered directly. The two MDN pages came from
  `developer.mozilla.org` directly. No archive copy was needed.
- The category-theory PDF is *Category Theory for Programming* by Benedikt Ahrens and Kobe Wullaert,
  arXiv:2209.01259v2, section 5.3. The MDN pages are `JSON.stringify()` and `JSON.parse()`.
- The TypeScript page reuses the `CC-BY-4.0-TS` record. The new `CC-BY-SA-4.0` and `CC-BY-SA-2.5`
  licence evidence files are stored with their hashes.
- Lesson 10.1 cites the category-theory and Object Types records; lesson 10.2 cites Object Types
  and both MDN records. Every locator resolves through `npm run validate:provenance`.

## Retrieval on 2026-12-13 for module 09

- The TypeScript Narrowing page and the forallx chapters 9, 19 and 23 came from their official
  sites directly. No archive copy was needed.
- The forallx Preface is the CC BY 4.0 grant. The legal code is the existing
  `sources/snapshots/license-cc-by-4.0.html`.
- The four records use the page or chapter heading as the locator: `Narrowing`, `Characteristic
  truth tables`, `19.5 De Morgan Rules` and `Building blocks of FOL`.
- Lesson 9.1 cites all four records; lesson 9.2 uses the narrowing and quantifier records in full.

## Retrieval on 2026-12-13 for module 11

- The Everyday Types page and the TypeScript 4.9 release notes came from
  `www.typescriptlang.org` directly. No archive copy was needed.
- The records are `SRC-TS-LITERAL-TYPES` for "Literal Types" and "Literal Inference", and
  `SRC-TS-SATISFIES` for "The satisfies Operator". Both reuse the `CC-BY-4.0-TS` record and its
  stored website licence.
- Lesson 11.1 cites both records. Its locators are `Literal Types` and `The satisfies Operator`;
  both resolve through `npm run validate:provenance`.
- Lesson 11.2 cites `SRC-CT4P-COPRODUCTS` for section 5.4, the existing `SRC-TS-NARROWING` record
  for "Discriminated unions" and "Exhaustiveness checking", and `SRC-TS-LITERAL-TYPES` for the
  tag. The coproduct record reuses `sources/snapshots/ct4p-products.pdf` and its hash; its locator
  is `5.4 (Binary) Coproducts`.

## Retrieval on 2026-12-13 for module 12

- The two category-theory records reuse the stored arXiv PDF; the two TypeScript 2.0 records share
  the new release-notes snapshot. Both came from official sites directly. No archive copy was
  needed.
- Lesson 12.1 cites `SRC-CT4P-INITIAL` for `5.1 Initial Objects`, `SRC-CT4P-TERMINAL` for
  `5.2 Terminal Objects`, `SRC-TS-NEVER` for `The never type`, and
  `SRC-TS-NULL-UNDEFINED` for `Null- and undefined-aware types`. All four locators resolve through
  `npm run validate:provenance`.
- The TypeScript 2.0 page predates `unknown`. The lesson states the current 7.0.2 rule for
  assignability and labels the difference as an adaptation in its provenance note.
- Lesson 12.2 cites `SRC-TS-VOID` for `void` and `SRC-MDN-UNDEFINED` for `Description`, plus
  `SRC-TS-NEVER` and `SRC-TS-NULL-UNDEFINED` from 12.1. The two new snapshots are
  `sources/snapshots/typescript-functions.html` and `sources/snapshots/mdn-undefined.html`; all
  four locators resolve through `npm run validate:provenance`.
- The `void` record reuses `CC-BY-4.0-TS`; the MDN record reuses `CC-BY-SA-2.5`.

## Retrieval on 2026-12-13 for module 13

- The Milewski book came from its official S3 URL and is stored unchanged as
  `sources/snapshots/ctfp.pdf`. The TypeScript record reuses the stored
  `sources/snapshots/typescript-functions.html`.
- Lesson 13.1 cites `SRC-CTFP-EXPONENTIALS` for `9.1 Universal Construction` and
  `SRC-TS-FUNCTION-TYPES` for `Function Type Expressions`. Both locators resolve through
  `npm run validate:provenance`. Section 9.1 defines the function object and states `eval` and the
  universal factorization; section 9.3 names the same object the exponential.
- The book record reuses `CC-BY-SA-4.0`; the TypeScript record reuses `CC-BY-4.0-TS`. No new
  licence is added.
- The book section states the evaluation map and the universal property. The Set examples, the
  Participant and PaymentRule types, the pension rule, the functions and the six tests are the
  course's own; they are not in the book. The audit corrected the first locator from 9.3 to 9.1
  after checking the stored PDF: 9.3 names the exponential, but 9.1 states the factorization.
- Lesson 13.2 cites `SRC-CTFP-CURRYING` for `9.2 Currying` and `SRC-TS-FUNCTION-TYPES` for
  `Function Type Expressions`. Section 9.2 states the one-to-one correspondence between
  functions of two variables and functions of one variable returning functions, and names the
  curried and uncurried versions. The record was added 2026-12-14 from the stored PDF, not
  fetched again; the locator resolves through `npm run validate:provenance`.
- The Plan type, the contribution rule, the curry and uncurry functions and the six tests are the
  course's own; they are not in the book or the handbook.

## Retrieval on 2026-12-14 for module 14

- `SRC-CTFP-CCC` and `SRC-CTFP-EXPONENTIAL-ALGEBRA` reuse `sources/snapshots/ctfp.pdf` and its
  SHA-256. The PDF was not fetched again, and no new licence is added.
- Section 9.4 states the three requirements for a Cartesian closed category. Section 9.5 states
  that the basic algebraic identities hold as isomorphisms in a bicartesian closed category.
- Lesson 14.1 cites the CCC record; lesson 14.2 will cite the algebra record.
  `npm run validate:provenance` reports the algebra record unused. That report is expected. The
  count check also stops until 14.2 cites it, so `validate:content` stays red through 14.1.

## Limits

- The check proves that a reference resolves and that the bytes did not change. It does not prove
  that the source is the best one for the claim. That is a review decision.
- Both M09 lessons are written. The narrowing and quantifier records support the preview in 9.1
  and the full treatment in 9.2. The M10 records support the product definition, the Object Types
  rules and the JSON omission and parsing claims; the pension records and tests are fictional.
- The PowerShell equivalents named in lessons 1.1 and 1.2 have no source record yet (OI-025).
- Every lesson has a separate-agent editorial review. No human editor or translator
  reviewed any lesson. `reviewStatus` stays `draft`.
- The panel and the lesson list show the record and the short excerpt, not the snapshot bytes. The
  stored copies are named, so a reader knows where they are, but there is no viewer for them.
- The claim and adaptation text is stored in English. A Spanish page shows it with a note that says
  so, because the source record has one text field, not two.
- An exercise has no provenance of its own in schema 5. Its steps are covered by the references of
  its lesson.
- The check runs in the local build and in the weekly monitor job, which passed from a manual
  start on 2026-12-10 (run 48644803703). The Monday schedule has not fired yet.

## Adding a source

1. Pick the official page and the exact section.
2. Retrieve it, store it in `sources/snapshots/`, and add a record to `sources/manifest.json`.
3. Run `npm run sources:fetch -- --write` to record the hash.
4. Add the reference to the lesson with a `supportedClaim`. A source may be stored before its
   lesson; until a lesson cites it, `check:counts` reports it as unused and the counts block stays
   at the cited total.
5. Run `npm run validate:provenance`.
