# OI-049 module block plan

Status: plan, 2026-12-12; M09 and M10 sections added 2026-12-13. This file chooses the next
modules and the work each one needs before its first lesson. It is not lesson content and it does
not claim a review.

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

## 6. M09: Logic and predicates

Phase C, baseline topics 12 and 13. Two lessons.

Status 2026-12-13: lessons 9.1 and 9.2 are written. This section fixes the lesson split, the
sources and the work before lesson 9.1. It is not a review. Both lessons are in the curriculum and
cite the stored records; both editorial rows are reviewed.

| Lesson | Title | Concept |
|---|---|---|
| M09.L1 | Propositions and Boolean expressions | `C-PROPOSITIONS` |
| M09.L2 | Predicates, quantifiers and guards | `C-PREDICATES-GUARDS` |

Module prerequisite: M08. Concept prerequisite: `C-IDENTITY-LAW`, reviewed in M08.L1. Lesson
prerequisites: M09.L1 needs M08.L1, and M09.L2 needs M09.L1. `C-PROPOSITIONS` is reviewed in
M09.L1 with `M09.L1.P1`; `C-PREDICATES-GUARDS` is reviewed in M09.L2 with `M09.L2.P3`. Both
lessons are written.

The shared preflight in section 2 applies to both lessons.

### Access before a learner can take M09

The chapter route unlocks a module only when the prerequisite module is PASSED. M05 to M07 have no
content, M08.L2 is missing, and no module can pass in the browser until an assessment path exists
(OI-026). Until then, review both lessons through `/en/preview/M09.L1`, `/es/preview/M09.L1`,
`/en/preview/M09.L2` and `/es/preview/M09.L2`. The chapter route stays locked. This does not block
writing the lessons.

### What each lesson teaches

M09.L1:

- a proposition has a truth value, and `true` and `false` are the only values;
- `&&`, `||` and `!` in a TypeScript condition, with the truth table for each;
- De Morgan: `!(p && q)` is `!p || !q`, and `!(p || q)` is `!p && !q`;
- a fictional pension rule with two conditions, and the difference between a Boolean type and a
  correct rule.

M09.L2:

- a predicate is a function from a value to a Boolean, such as `isAdult(age)`;
- course-written `allMeetRule` and `anyMeetRule` loops over a finite array read as "for all" and
  "there exists"; forallx supplies the quantifier meaning, and the loops are the course's code;
- a user-defined type predicate, `pet is Fish`, and narrowing with `typeof`, `in` and `instanceof`;
- what narrowing proves and does not prove: the guard checks a runtime shape, not a business rule.

Both lessons use `pension-lab` from M04. The delta is `src/logic.ts`, `src/predicates.ts`,
`test/logic.test.js` and `test/predicates.test.js`; the tests import the emitted files, as lesson
4.2 does. No new package and no new dependency.

### Sources to retrieve

| Record | Page and section | Claim |
|---|---|---|
| `SRC-TS-NARROWING` | TypeScript Handbook, page "Narrowing" (the sections "typeof type guards", "Truthiness narrowing", "The in operator narrowing", "instanceof narrowing", "Using type predicates") | A type guard narrows a union in the branch it guards, and a type predicate takes the form `parameter is Type`. |
| `SRC-LOGIC-TRUTH-TABLES` | forall x: Calgary, chapter 9, "Characteristic truth tables" | Each connective has a truth table fixed by the truth value of its parts. |
| `SRC-LOGIC-DE-MORGAN` | forall x: Calgary, chapter 19, section 19.5, "De Morgan Rules" | The four De Morgan laws relate a negated conjunction or disjunction to its parts. |
| `SRC-LOGIC-QUANTIFIERS` | forall x: Calgary, chapter 23, "Building blocks of FOL" (sections 23.3 "Predicates", 23.4 "Quantifiers" and 23.5 "Domains") | Predicates combine with names to make a sentence, and the quantifiers range over a non-empty domain. |

Each record has one locator: the page or chapter heading. The named subsections are the evidence
for the claim; they are not separate records.

The book is *forall x: Calgary*, Fall 2025 edition (revision bb86fe9, 2026-10-22), by P. D. Magnus,
Tim Button, Robert Trueman and Richard Zach, with contributions by J. Robert Loftis and Aaron
Thomas-Bolduc. Its Preface states: "The resulting text is licensed under a Creative Commons
Attribution 4.0 license."

URLs:

- TypeScript Narrowing: `https://www.typescriptlang.org/docs/handbook/2/narrowing.html`
- forall x chapter 9: `https://forallx.openlogicproject.org/html/Ch9.html`
- forall x chapter 19: `https://forallx.openlogicproject.org/html/Ch19.html`
- forall x chapter 23: `https://forallx.openlogicproject.org/html/Ch23.html`

Licences:

- the TypeScript page reuses `CC-BY-4.0-TS`, already stored;
- the book needs a publisher record, `CC-BY-4.0-FORALLX`, with the stored Preface as evidence;
  `sources/snapshots/license-cc-by-4.0.html` holds the legal code.

Store the TypeScript page, the three chapter HTML files and the Preface unchanged, then record each
source with its own hash. All three chapter records use the title *forall x: Calgary* and the same
edition, so they share one document group in the Sources panel.

Chapter 19 states the De Morgan laws as proof rules. The lesson uses the truth-table form, so its
adaptation note must say that. The book writes the connectives as ¬, ∧ and ∨; the lesson maps them
to `!`, `&&` and `||`, which is also the course's adaptation. The book does not mention TypeScript;
every TypeScript example is the course's own.

### Verification before the text

Run these in the scratch `pension-lab` and record the exact output:

- `npx tsc --noEmit` with the M03 `tsconfig.json`;
- `npx tsc`, then `node --test`, for the new logic and predicate tests;
- one Node command that prints the truth table for `&&`, `||` and `!`, and both De Morgan pairs;
- one failing case: a wrong De Morgan rewrite, and the test that catches it.

Every code block must compile under TypeScript 7.0.2. The pension rule is fictional and labelled
(R-A03). Do not claim a browser type check: the page has no TypeScript compiler (OI-035).

### Assessment and review

- Three objectives per lesson, and three practice items per lesson.
- One practice item per concept is the assessment: `C-PROPOSITIONS` in M09.L1.P1 and
  `C-PREDICATES-GUARDS` in M09.L2.P3. Both concepts are reviewed.
- No exercise is planned, as in M08.L1. The chapter route is locked, and the preview route cannot
  show the interactive editor, so the practice items carry the assessed work.
- Both editorial rows are reviewed.
- Review both languages with a separate agent, fix every material defect, then review again. The
  reviewer is an agent, not a person, and shares this conversation.
- Update `curriculum.ts` with the two lesson entries, `curriculum.test.ts`, the coverage table,
  README, the provenance and current-state counts, the acceptance-gate evidence, OI-049 and the
  editorial audit.
- Update the hand-copied counts: `sources.test.ts` (54 records and 36 document groups),
  `countsBlock.test.ts`, and the 58-card count in `tests/e2e/smoke.spec.ts` (63 with the four
  records and one licence).

### Before the first lesson

1. Add the `CC-BY-4.0-FORALLX` licence record and the Preface snapshot. Done 2026-12-13.
2. Add the four source records with snapshots and hashes. Confirm each locator on the stored page.
   Done 2026-12-13: `sources:fetch` and `validate:provenance` pass; all four are now cited by
   lesson 9.1.
3. Add `M09.L1` and `M09.L2` to the curriculum with their titles and `authored: false`, then set
   `authored: true` in the lesson commit. Done: both lessons are authored.
4. Keep each concept `planned` until its assessed practice item exists. `C-PROPOSITIONS` is
   reviewed with `M09.L1.P1`; `C-PREDICATES-GUARDS` is reviewed with `M09.L2.P3`.
5. Add the project files and run the verification commands. L1 added `src/logic.ts` and
   `test/logic.test.js`; 9.2 added `src/predicates.ts` and `test/predicates.test.js`.
6. Prepare the editorial rows, then write the lessons. Both rows are reviewed after separate-agent
   rounds and a post-fix recheck.
7. Apply the rest of the shared preflight: every IC01–IC16 element present or planned, the version
   metadata and both languages.

The four checks, `npm run check:bank` and the browser suite are the gates after the text, not before
it. All four M09 records are cited: lesson 9.1 cites four and lesson 9.2 cites two. At the end of
M09, the counts block showed 54 sources, 9 licences, 66 references, 12 lessons, 24 reviewed
inventory rows and 17 reviewed concepts.

## 7. M10: Products and optional records

Phase D, baseline topic 14. Two lessons.

Status 2026-12-13: lessons 10.1 and 10.2 are written. This section fixes the lesson split, the
sources and the work before lesson 10.1. It is not a review. Both lessons are in the curriculum
and cite the stored records; both editorial rows are reviewed.

| Lesson | Title | Concept |
|---|---|---|
| M10.L1 | Products, records and tuples | `C-PRODUCTS` |
| M10.L2 | Optional and readonly records | `C-OPTIONAL-RECORDS` |

Module prerequisite: M09. Concept prerequisite: `C-PREDICATES-GUARDS`, reviewed in M09.L2.
Lesson prerequisites: M10.L1 needs M09.L2, and M10.L2 needs M10.L1. `C-PRODUCTS` is reviewed in
M10.L1 with `M10.L1.P3`; `C-OPTIONAL-RECORDS` is reviewed in M10.L2 with `M10.L2.P3`. Both
lessons are written.

The shared preflight in section 2 applies to both lessons.

### Access before a learner can take M10

The chapter route unlocks a module only when M09 is PASSED. M05 to M07 have no content, M08.L2 is
missing, and no module can pass in the browser until an assessment path exists (OI-026). Until
then, review both lessons through `/en/preview/M10.L1`, `/es/preview/M10.L1`,
`/en/preview/M10.L2` and `/es/preview/M10.L2`. The chapter route stays locked. This does not block
writing the lessons.

### What each lesson teaches

M10.L1:

- a binary product `A × B`, its two projections, pairing and the universal property;
- records and fixed-length tuples as products, with projections and destructuring;
- why `number[]` is not a fixed binary product and why extra fields are allowed by structural typing;
- a fictional pension record whose rule still has one owner.

M10.L2:

- an optional property, `endDate?: string`, and its `string | undefined` read type;
- `readonly` as a compile-time restriction, not a runtime freeze, and a new record instead of a write;
- JSON omission of `undefined`, parsing, and validation before use;
- a fictional contribution record with six passing tests.

### Sources to retrieve

| Record | Page and section | Claim |
|---|---|---|
| `SRC-CT4P-PRODUCTS` | Ahrens and Wullaert, *Category Theory for Programming*, arXiv:2209.01259v2, section 5.3 "(Binary) Products" | A product is an object with two projections; every pair of maps into its factors factors through it by exactly one map. |
| `SRC-TS-OBJECT-TYPES` | TypeScript Handbook, page "Object Types" (sections "Optional Properties", "readonly Properties" and "Tuple Types") | Object properties can be optional or readonly; a tuple type knows its length and the type at each position. |
| `SRC-MDN-JSON-STRINGIFY` | MDN, `JSON.stringify()`, section "Description" | `undefined` values are omitted from objects and become `null` in arrays during JSON serialization. |
| `SRC-MDN-JSON-PARSE` | MDN, `JSON.parse()`, section "Description" | `JSON.parse` constructs a JavaScript value from JSON text. |

Licences: `CC-BY-SA-4.0` for the category-theory PDF; `CC-BY-4.0-TS` for the TypeScript page;
`CC-BY-SA-2.5` for the MDN pages. The new `CC-BY-SA-2.5` licence has a stored legal-code snapshot.
The PDF, TypeScript page and two MDN pages are stored unchanged with their hashes.

### Verification before the text

Run these in a scratch `pension-lab` and record the exact output:

- `npx tsc --noEmit` with the M03 `tsconfig.json`;
- `npx tsc`, then `node --test test/products.test.js test/records.test.js`;
- the five product tests and the six optional-record tests, eleven in total;
- every source locator and hash through `npm run validate:provenance`.

Every code block must compile under TypeScript 7.0.2. The pension rule and records are fictional
and labelled (R-A03). Do not claim a browser type check: the page has no TypeScript compiler
(OI-035).

### Assessment and review

- Three objectives per lesson, and three practice items per lesson.
- One practice item per concept is the assessment: `C-PRODUCTS` in M10.L1.P3 and
  `C-OPTIONAL-RECORDS` in M10.L2.P3. Both concepts are reviewed.
- No exercise is planned. The chapter route is locked, and the preview route cannot show the
  interactive editor, so the practice items carry the assessed work.
- Both editorial rows are reviewed.
- Review both languages with separate agents, fix every material defect, then recheck. The
  reviewers are agents, not people, and share this conversation.
- Update `curriculum.ts` with the two lesson entries, `curriculum.test.ts`, the coverage table,
  README, the provenance and current-state counts, the acceptance-gate evidence, OI-049 and the
  editorial audit.
- Update the hand-copied counts: `sources.test.ts` (58 records and 40 document groups),
  `countsBlock.test.ts`, and the 68-card count in `tests/e2e/smoke.spec.ts`.

After M10, the counts block shows 58 sources, 10 licences, 71 references, 14 lessons, 26 reviewed
inventory rows, 19 reviewed and 72 planned concepts in 43 modules, and 36 modules with no content.
The Sources panel has 40 document groups.

## 8. Work order

1. M02 sources and licences. Done 2026-12-12: the records and the licence records, hashes
   checked.
2. M02 lessons L1 and L2. Done 2026-12-12. The separate-agent reviews ran and every defect they
   found is fixed; the final review is recorded in `docs/PEDAGOGICAL-EDITORIAL-AUDIT.md`.
3. M03 sources and licence evidence, and lessons L1 to L3. Written 2026-12-12: the records and
the licence evidence files. Separate-agent reviews passed after the fixes.
4. M04 sources and GPL-2.0 evidence, then lessons L1 and L2, then the review. Done 2026-12-12: the
   records, the two lessons and the passing post-fix reviews.
5. Plan M09 as the fourth module. Done 2026-12-13: section 6 gives the two lessons, the four
   source records, the publisher licence and the preflight before lesson 9.1.
6. M09 sources and licence evidence. Done 2026-12-13: the `CC-BY-4.0-FORALLX` record, the Preface
   snapshot and the four source records with hashes. All four are cited by lesson 9.1.
7. M09 lesson 9.1. Written 2026-12-13: both languages, three practice items, four cited records,
   the curriculum entry and the counts. Three separate-agent reviews ran; every finding is fixed
   and the final recheck passed.
8. M09 lesson 9.2. Written 2026-12-13: both languages, three practice items, the quantifier and
   narrowing records, seven tested predicates and a reviewed editorial row. Two separate-agent
   reviews, a post-fix recheck and a final semantic recheck passed. The full Playwright suite then
   passed 30 tests, including a new M09.L2 test.
9. M10 sources and lessons 10.1 and 10.2. Written 2026-12-13: four source records, the
   `CC-BY-SA-2.5` licence, two lessons in both languages, five product tests and six optional-record
   tests. The English/technical and Spanish/parity reviews ran; their material defects are fixed
   and the post-fix recheck passed.

## 9. Done when

A module is done for this block when:

- every claim in a lesson resolves to a stored record and one of its locators;
- both languages are present and the code bytes match;
- every command and JSON or TypeScript check has a recorded result, or the lesson names the check
  it could not run;
- every lesson has an editorial row and a passed separate-agent review;
- the four checks pass;
- `docs/ACCEPTANCE-GATES.md`, `docs/REQUIREMENTS.md` and `docs/OPEN-ITEMS.md` carry the evidence.

A green build alone is not done. It proves the schema, not the teaching.

## 10. Limits

- No human editor has reviewed the lessons. The record says so.
- No browser compiler exists (OI-035), so TypeScript checks run on Node, not in the page.
- The npm documentation is at 11.21.3; the environment pins 11.19.1.
- A source record with no lesson reference is not content. Every M02 record now has a lesson
  reference.
- M09 and M10 are written. Both modules have two lessons in both languages with three practice
  items each and cited records; all four editorial rows are reviewed. The chapter route stays
  locked until M05 to M08 have content and the assessment path exists; the preview routes can show
  the lessons. M11 is next.
