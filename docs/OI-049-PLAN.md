# OI-049 module block plan

Status: plan, 2026-12-12. This file chooses the next three modules and the work each one needs
before its first lesson. It is not lesson content and it does not claim a review.

## 1. Decision

Write M02, then M03, then M04. M09 is the best fourth module.

The concept registry (`apps/web/src/content/concepts.json`) gives the evidence:

- Only two modules start from concepts that are already reviewed: M02 and M09.
- M02 needs `C-FILE-INSPECTION`, reviewed in M01.L2.
- M03 needs `C-REPRODUCIBLE-INSTALL`, which M02 introduces.
- M04 needs `C-MODULES-SOURCE-MAPS`, which M03 introduces, and then `C-DIAGNOSTICS`.
- M09 needs `C-IDENTITY-LAW`, reviewed in M08.L1, and teaches `C-PROPOSITIONS` and
  `C-PREDICATES-GUARDS` itself.

M09 to M11 is the other chain that can start now: M09 needs `C-IDENTITY-LAW`, M10 needs
`C-PREDICATES-GUARDS`, and M11 needs `C-OPTIONAL-RECORDS`. That chain is viable, but it starts a
branch and leaves Phase A open.

Phase A is on the critical path. M05's first concept, `C-VALUE-EQUALITY`, needs
`C-GIT-VERIFICATION` from M04, so no Phase B module can start before M04. The block is therefore
M02, M03 and M04: it closes Phase A, and each module adds two reviewed concept ids. M09 to M11 is
the best next branch, after the toolchain is complete.

### Modules not chosen

| Module | Why not in this block |
|---|---|
| M06 | `C-SETS-AND-TYPES` needs `C-CLOSURES-ITERATORS` from M05. |
| M07 | `C-TYPED-MORPHISMS` needs `C-SPECIAL-TYPES` from M06, and G27.03 needs M09 before M07. |
| M10 | `C-PRODUCTS` needs `C-PREDICATES-GUARDS` from M09. |
| M22 | `C-SEMIGROUPS` needs `C-BRANDED-HKT` from M21. |
| M09 | The best later branch: M09 to M11 can start now, but it leaves Phase A open. |

## 2. Shared preflight

Before the first lesson of any module:

1. **Licence record.** Add the licence to `sources/manifest.json`, store the licence text in
   `sources/snapshots/`, and record its SHA-256. A licence is `permitted-with-notice` only when its
   text says so.
2. **Source records.** One record per retrieved section, with publisher, title, edition, URL,
   section, anchor, retrieval date, snapshot, hash, method, licence, attribution, concepts and a
   short excerpt. Run `npm run sources:fetch -- --write` only for bytes that were stored.
3. **Project skeleton.** All three modules use one project, `pension-lab`: `package.json`, `src/`,
   `test/`, `.gitignore` and a short README that says the data is fictional. M02 creates it; M03
   adds `tsconfig.json` and the first two modules; M04 adds the test and the Git history. No file is
   invented twice.
4. **Concept entry.** A lesson may introduce a concept only when the registry lists it as `planned`
   for that module and every prerequisite is reviewed. After the lesson has an assessed item, the
   concept moves to `reviewed` with `introducedIn` and `assessments`.
5. **Objectives and contract.** Three objectives per lesson. Every IC01 to IC16 element is `present`
   with evidence or `planned`. No lesson is marked verified while an element is planned.
6. **Both languages.** Each text field carries English and Spanish. Code, ids, paths and command
   output stay byte-identical.
7. **Verification.** Every command runs in this environment and its output is recorded. Every JSON
   block parses. Every TypeScript block compiles under the pinned compiler, or the lesson says that
   the check is not available.
8. **Editorial row.** Add the lesson to `docs/editorial-inventory.json` before review. A lesson file
   with no row fails `npm run check:editorial`.
9. **Separate-agent review.** Review both languages, fix every defect, then review again. The
   reviewer is an agent, not a person, and shares this conversation.
10. **Checks.** `npm run typecheck`, `npm test`, `npm run validate:content`, `npm run build`.

Pins: Node 24.22.1, npm 11.19.1, TypeScript 7.0.2. The npm documentation pages carry npm CLI
11.21.3. Any command that changed between 11.19.1 and 11.21.3 needs a recorded check before a
lesson uses it.

## 3. M02: Node and reproducible installs

Phase A, baseline topics 02 and 03. Two lessons.

Status 2026-12-12: both lessons are written, and both editorial rows are recorded. Separate-agent
reviews ran; every material defect they found is fixed, and the evidence is in
`docs/PEDAGOGICAL-EDITORIAL-AUDIT.md`.

| Lesson | Title | Concept | The learner can |
|---|---|---|---|
| M02.L1 | Node, npm and one toolchain | `C-NODE-RUNTIME` | say what Node runs and what npm installs, print both versions, start a project, and run one package command with `npx` |
| M02.L2 | package.json, scripts and a lockfile | `C-REPRODUCIBLE-INSTALL` | read `package.json`, add a script, install a dependency, keep the lockfile, and rebuild the tree with `npm ci` |

### Sources

The records were retrieved from the official site on 2026-12-12 and stored with their hashes.
The table names the claim each section can support.

| Record | Page and section | Claim |
|---|---|---|
| `SRC-NODE-LEARN-INTRO` | Introduction to Node.js | Node.js runs JavaScript outside a browser. |
| `SRC-NODE-LEARN-NPM` | An introduction to the npm package manager | npm installs the dependencies that a project needs. |
| `SRC-NPM-PACKAGE-JSON` | package.json, Description | The file must be JSON and describes the package. |
| `SRC-NPM-PACKAGE-JSON-SCRIPTS` | package.json, scripts | `scripts` maps a name to a command. |
| `SRC-NPM-PACKAGE-JSON-DEPS` | package.json, dependencies | A dependency maps a package name to a version range. |
| `SRC-NPM-INSTALL` | npm-install, Description | `npm install` installs a package and its dependencies. |
| `SRC-NPM-PACKAGE-LOCK` | package-lock.json, Description | The lockfile describes the exact tree, so later installs match it. |
| `SRC-NPM-CI` | npm-ci, Description | `npm ci` makes a clean install for automation and needs the lockfile. |
| `SRC-NPM-RUN` | npm-run, Description | `npm run` runs a command from the `scripts` object. |
| `SRC-NPM-PKG` | npm-pkg, Description | `npm pkg set` writes a dot-separated key in `package.json`. |
| `SRC-NPM-NPX` | npx, Description | `npx` runs a package command from a local or remote package. |
| `SRC-NPM-DOWNLOADING` | Downloading and installing Node.js and npm, Checking your version of npm and Node.js | `node -v` and `npm -v` print the installed versions. |
| `SRC-NPM-INIT` | npm-init, Description | `npm init -y` writes a `package.json` without questions. |

Licences: `MIT` for the Node.js website, evidence `sources/snapshots/license-mit.txt`;
`CC-BY-4.0-NPM` for the npm documentation, evidence `sources/snapshots/npm-docs-license-grant.txt`,
which records the grant in the documentation README. The legal code is `CC-BY-4.0`, evidence
`sources/snapshots/license-cc-by-4.0.html`.

### What the lessons have

- Three objectives per lesson.
- Three practice items per lesson, and one command exercise per lesson with accepted forms.
- English and Spanish text.
- The commands were run in a scratch copy on 2026-12-12: `node -v`, `npm -v`, `npm init -y`,
  `npm install typescript@7.0.2`, `npm pkg set scripts.check="node -v"`, `npm run check`, `npm ci`,
  `ls package-lock.json` and `npx --yes typescript@7.0.2 --version`. They returned the results named
  in the text.
- Two rows in `docs/editorial-inventory.json`, added before review.
- Several review rounds by separate agents. The fixes are recorded. The reviewer type is
  `separate-agent`, not a person.

No lesson may claim that an install ran on the learner's machine. Terminal output is labelled as
recorded or simulated.

## 4. M03: The compiler

Phase A, baseline topics 04, 05 and 06. Three lessons.

Status 2026-12-12: the source records, the licence evidence files and lessons 3.1 to 3.3
are written. Separate-agent reviews ran; every material defect is fixed, and the post-fix
verification passed both languages. The commands were run in a scratch project.

| Lesson | Title | Concept |
|---|---|---|
| M03.L1 | tsconfig and strictness | `C-COMPILER-OPTIONS` |
| M03.L2 | Compile, transpile and source maps | `C-MODULES-SOURCE-MAPS` |
| M03.L3 | ES modules and CommonJS | `C-MODULES-SOURCE-MAPS` |

Sources retrieved and recorded from the official sites:

- tsconfig.json: `https://www.typescriptlang.org/docs/handbook/tsconfig-json.html`
- `strict`: `https://www.typescriptlang.org/tsconfig/strict.html`
- `module`: `https://www.typescriptlang.org/tsconfig/module.html`
- `sourceMap`: `https://www.typescriptlang.org/tsconfig/sourceMap.html`
- `outDir`: `https://www.typescriptlang.org/tsconfig/outDir.html`
- `rootDir`: `https://www.typescriptlang.org/tsconfig/rootDir.html`
- `noEmit`: `https://www.typescriptlang.org/tsconfig/noEmit.html`
- Modules reference: `https://www.typescriptlang.org/docs/handbook/modules/reference.html`
- Node.js, Modules: Packages: `https://nodejs.org/api/packages.html`
- Node.js, Command-line API, `--enable-source-maps`: `https://nodejs.org/api/cli.html#--enable-source-maps`

The site repository reports CC-BY-4.0. Store the repository licence file from branch `v2` and the
GitHub API licence record before the first source record. The `CC-BY-4.0` licence record already
exists; this adds the evidence for this publisher and the attribution text.

The Node.js API pages use the Node core MIT notice, not the website notice. Add a second MIT
evidence record for `https://github.com/nodejs/node/blob/main/LICENSE` when the first Node API page
is retrieved. M04 reuses it.

Checks before the text:

- compile every block with the pinned compiler under the lesson's `tsconfig.json`;
- show one diagnostic that fails and one that passes;
- run the ES module file and the CommonJS file under Node 24.22.1;
- show one stack frame that points at the source file through the map.

## 5. M04: Diagnostics, tests, Git

Phase A, baseline topic 07. Two lessons.

Status 2026-12-12: the source records, the GPL-2.0 evidence files and lessons 4.1 and 4.2 are
written. The commands ran in a scratch project. Separate-agent reviews ran; every material defect
is fixed, and the post-fix verification passed. The reviewer type is `separate-agent`, not a
person.

| Lesson | Title | Concept |
|---|---|---|
| M04.L1 | Read a diagnostic and debug | `C-DIAGNOSTICS` |
| M04.L2 | A first test and a small commit | `C-GIT-VERIFICATION` |

Sources to retrieve and record:

- TypeScript, Understanding Errors:
  `https://www.typescriptlang.org/docs/handbook/2/understanding-errors.html`
- Node.js, Debugging Node.js: `https://nodejs.org/en/learn/getting-started/debugging`
- Node.js test runner: `https://nodejs.org/api/test.html`
- Git manual: `git-commit`, `git-log`, `git-diff`, `git-status` and `git-add` on `https://git-scm.com/docs/`
- The review added `SRC-NODE-TEST-EXIT`, `SRC-NODE-ASSERT` and `SRC-GIT-ADD` because the lessons
  use the exit code, the assertion and the add command. Each has a stored snapshot and a hash.

Licences: the Node API and Learn pages reuse the MIT records from M02 and M03. The Git manual is
GPL-2.0; the `git/git` `COPYING` file states version 2, so add a `GPL-2.0` licence record and store
that file.

Checks before the text:

- run the test once while it fails and once after the fix; record both outputs;
- run every Git command in a scratch repository and record `git status` and `git log`;
- keep the failing case and the fix in the lesson, not only the passing case.

## 6. Work order

1. M02 sources and licences. Done 2026-12-12: the records and the licence records, hashes
   checked.
2. M02 lessons L1 and L2. Done 2026-12-12. The separate-agent reviews ran and every defect they
   found is fixed; the final review is recorded in `docs/PEDAGOGICAL-EDITORIAL-AUDIT.md`.
3. M03 sources and licence evidence, and lessons L1 to L3. Written 2026-12-12: the records and
the licence evidence files. Separate-agent reviews passed after the fixes.
4. M04 sources and GPL-2.0 evidence, then lessons L1 and L2, then the review. Done 2026-12-12: the
   records, the two lessons and the passing post-fix reviews.
5. Plan M09 as the fourth module.

## 7. Done when

A module is done for this block when:

- every claim in a lesson resolves to a stored record and one of its locators;
- both languages are present and the code bytes match;
- every command and JSON or TypeScript check has a recorded result, or the lesson names the check
  it could not run;
- every lesson has an editorial row and a passed separate-agent review;
- the four checks pass;
- `docs/ACCEPTANCE-GATES.md`, `docs/REQUIREMENTS.md` and `docs/OPEN-ITEMS.md` carry the evidence.

A green build alone is not done. It proves the schema, not the teaching.

## 8. Limits

- No human editor has reviewed the lessons. The record says so.
- No browser compiler exists (OI-035), so TypeScript checks run on Node, not in the page.
- The npm documentation is at 11.21.3; the environment pins 11.19.1.
- A source record with no lesson reference is not content. Every M02 record now has a lesson
  reference.
