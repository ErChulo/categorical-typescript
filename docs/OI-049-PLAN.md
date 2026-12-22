# OI-049 module block plan

Status: plan, 2026-12-12; M09 to M13 sections added 2026-12-13; M14 section added 2026-12-14. This file chooses the next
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
content, M08.L2 is missing, and M09 has no reviewed assessment (OI-026). The chapter route and the
preview routes stay locked. This does not block writing the lessons.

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
missing, and M10 has no reviewed assessment (OI-026). The chapter route and the preview routes
stay locked. This does not block writing the lessons.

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

## 8. M11: Sums

Phase D, baseline topics 15 and 23. Two lessons.

Status 2026-12-13: pre-work done and lessons 11.1 and 11.2 written. Lesson 11.1 cites the two stored
TypeScript records, and lesson 11.2 cites the coproduct record, the extended narrowing record and
the literal-types record, so `check:counts` passes. This section fixes the lesson split, the source
records and the work before lesson 11.1. It is not a review. The module summary already says
"Literal types first, then discriminated unions, exhaustiveness and parse-don't-validate."

| Lesson | Title | Concept |
|---|---|---|
| M11.L1 | Literal types and tags | `C-LITERAL-TAGS` |
| M11.L2 | Coproducts and discriminated unions | `C-COPRODUCTS` |

Module prerequisite: M10. Concept prerequisite: `C-OPTIONAL-RECORDS`, reviewed in M10.L2.
M11.L1 needs M10.L2, and M11.L2 needs M11.L1. `C-LITERAL-TAGS` is reviewed with `M11.L1.P3`;
`C-COPRODUCTS` is reviewed with `M11.L2.P3`.

The shared preflight in section 2 applies to both lessons.

### Concept order

The registry first listed `C-COPRODUCTS` before `C-LITERAL-TAGS`, which did not match the teaching
order: a discriminated union needs a literal tag before the coproduct lesson can use it. The
pre-work changed the planned prerequisites to:

- `C-LITERAL-TAGS`: prerequisite `C-OPTIONAL-RECORDS`;
- `C-COPRODUCTS`: prerequisite `C-LITERAL-TAGS`.

This keeps `C-OPTIONAL-RECORDS` on the path and leaves `C-INITIAL-TERMINAL`, which already needs
`C-LITERAL-TAGS`, in the right order. The registry check must pass before either lesson is written.

### Access before a learner can take M11

The chapter route unlocks a module only when M10 is PASSED. M05 to M07 have no content, M08.L2 is
missing, and M11 has no reviewed assessment (OI-026). The chapter route and the preview routes
stay locked. This does not block writing the lessons.

### What each lesson teaches

M11.L1:

- a literal type names one string, number or boolean value, and a union names a finite set of them;
- why `let` widens a literal to `string`, and how `const` and `as const` keep the literal type;
- `satisfies` to check an object against a type without widening its inferred properties;
- a fictional `kind` tag such as `'active' | 'retired'`, without yet forming a union of records.

M11.L2:

- a coproduct `A + B`, its two injections and its eliminator `[f, g]`;
- the universal property: every pair of maps from the two parts factors through the coproduct by
  exactly one map;
- a discriminated union of tagged records, `switch` narrowing on the tag, and a `never` check for
  exhaustiveness;
- the difference between a plain union, which can overlap, and a tagged disjoint union;
- the ten-step derivation in AMD-007 section 4, from explicit payment requirements to the tagged
  union, with valid and invalid values, compiler checks and consuming functions (G27.08);
- parse, do not validate: a parser returns the typed alternative for a known tag and rejects an
  unknown tag;
- a fictional pension payment with two tagged alternatives, and validation before use.

Both lessons use `pension-lab` from M10. The delta is `src/sums.ts` and `test/sums.test.js`; the
tests import the emitted files, as lesson 10.2 does. No new package and no new dependency.

### Sources to retrieve

| Record | Page and section | Claim |
|---|---|---|
| `SRC-TS-LITERAL-TYPES` | TypeScript Handbook, "Everyday Types", sections "Literal Types" and "Literal Inference" | A literal type names a specific string, number or boolean; `as const` keeps the literal types of an object instead of widening them. |
| `SRC-TS-SATISFIES` | TypeScript 4.9 release notes, "The `satisfies` Operator" | `satisfies` checks that an expression matches a type without changing the inferred type of that expression. |
| `SRC-CT4P-COPRODUCTS` | Ahrens and Wullaert, *Category Theory for Programming*, arXiv:2209.01259v2, section 5.4 "(Binary) Coproducts" | A coproduct of A and B is an object C with two injections; every pair of maps from A and B into D factors through C by exactly one map. |
| `SRC-TS-NARROWING` | The existing TypeScript "Narrowing" record, sections "Discriminated unions" and "Exhaustiveness checking" | A common literal property narrows each union member, and a `switch` can use `never` to detect a missing case. |

Three records are new: `SRC-TS-LITERAL-TYPES`, `SRC-TS-SATISFIES` and `SRC-CT4P-COPRODUCTS`.
`SRC-TS-NARROWING` already exists and is cited by M09. Lesson 11.1 cites the two new TypeScript
records; lesson 11.2 cites the coproduct and narrowing records and reuses the literal-types record.
That is five references. The two TypeScript records are stored before 11.1 and stay unused until
that lesson cites them; the coproduct record joins 11.2 in the same change as the lesson that
cites it.

Store these bytes unchanged and record their hashes:

- `sources/snapshots/typescript-everyday-types.html` from
  `https://www.typescriptlang.org/docs/handbook/2/everyday-types.html#literal-types`;
- `sources/snapshots/typescript-4-9-satisfies.html` from
  `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-9.html#the-satisfies-operator`;
- `sources/snapshots/ct4p-products.pdf` already holds section 5.4; reuse it and its hash.

The new source records need no new licence. The TypeScript pages reuse `CC-BY-4.0-TS`; the PDF
reuses `CC-BY-SA-4.0`. Use the section heading as the locator and the page anchor as the anchor.
The category-theory record uses `S5.4`. The existing `SRC-TS-NARROWING` record uses `Narrowing` as its
locator; its claim names the two subsections. Before 11.2, extend that record's concepts with
`discriminated-unions` and `exhaustiveness`; do not duplicate its page or snapshot.

Use the shared fields in section 2 for each new record, with these fixed values:

- `SRC-TS-LITERAL-TYPES`: Microsoft, version `TypeScript 7.0.2 documentation`, retrieved
  `2026-12-13`, `via` `official-site`, method `curl -L --compressed; the HTML response is stored
  unchanged`, concepts `literal-types`, `literal-inference`, `as-const`, and the Microsoft
  attribution already used by `SRC-TS-OBJECT-TYPES`;
- `SRC-TS-SATISFIES`: Microsoft, version `TypeScript 4.9 release notes`, retrieved `2026-12-13`,
  `via` `official-site`, same method and attribution, concepts `satisfies`, `type-inference`;
- `SRC-CT4P-COPRODUCTS`: arXiv, version `arXiv:2209.01259v2, 2026-03-05`, URL
  `https://arxiv.org/pdf/2209.01259`, retrieved `2026-12-13`, `via` `official-site`, method that
  stores the existing PDF unchanged, attribution from `SRC-CT4P-PRODUCTS`, concepts `coproducts`,
  `injections`, `universal-property`.

Use the first sentence of each section as the excerpt and set `revision` to `null`.

### Verification before the text

Build the examples in a scratch `pension-lab` from M10 and record the exact output:

- `npx tsc --noEmit` with the M03 `tsconfig.json` and a compile-only fixture: `as const` keeps the
  literal type, a valid `satisfies` keeps the inferred type, `// @ts-expect-error` catches a
  misspelled key, and another catches a missing union case;
- `npx tsc`, then `node --test test/sums.test.js`;
- at least seven runtime tests: left and right injection, matching both alternatives, an exhaustive
  switch, a parser that returns the tagged payment for valid input, and a parser that rejects an
  unknown tag;
- every source locator and hash through `npm run validate:provenance` after the records are added.

Every code block must compile under TypeScript 7.0.2. The pension payment is fictional and labelled
(R-A03). Do not claim a browser type check: the page has no TypeScript compiler (OI-035).

### Before lesson 11.1

1. In `concepts.json`, swap the two planned prerequisites described above. Run the registry tests.
2. Add `M11.L1` and `M11.L2` to `curriculum.ts` with `authored: false`. Per-lesson prerequisites
   live in the lesson JSON, not in `curriculum.ts`. The curriculum page then counts two lessons and
   none written, and the module page names both as planned. A preview route returns a lesson only
   when its content file exists.
3. Add `SRC-TS-LITERAL-TYPES` and `SRC-TS-SATISFIES` with their snapshots and hashes; run provenance.
   Do not add the coproduct record yet; it belongs to 11.2.
4. Add `src/sums.ts`, `src/type-checks.ts` and `test/sums.test.js` to the scratch `pension-lab`, then
   run the compile-only and runtime checks above; record the exact output and the version pins. Done
   2026-12-13: `tsc --noEmit` exited 0, the same fixture without the directives produced five
   expected errors, seven tag tests passed, and the module fixture passed eight tests; a missing
   union case failed with TS2345.
5. Write `m11.l1.json` in both languages, set `M11.L1` to `authored: true`, add its two source refs
   and its editorial row, and run the four checks plus `check:bank`. The editorial check compares
   inventory rows with authored lessons, so no M11 row can exist earlier. Done 2026-12-13: both
   languages, three practice items, the two cited records, the curriculum entry and a reviewed
   editorial row; the four checks, `check:bank` and `check:counts` pass.
6. Before 11.2, add `SRC-CT4P-COPRODUCTS`, extend `SRC-TS-NARROWING`, then write 11.2. Done
   2026-12-13: the coproduct record reuses the stored PDF and its hash, the narrowing record gains
   `discriminated-unions` and `exhaustiveness`, and lesson 11.2 cites all three records.

### Assessment and review

- Three objectives per lesson, and three practice items per lesson.
- One practice item per concept is the assessment: `C-LITERAL-TAGS` in M11.L1.P3 and
  `C-COPRODUCTS` in M11.L2.P3.
- No exercise is planned. The chapter route is locked, and the preview route cannot show the
  interactive editor, so the practice items carry the assessed work.
- Review both languages with separate agents, fix every material defect, then recheck. The
  reviewers are agents, not people, and share this conversation.
- Add editorial rows and set them to `reviewed` only after the reviews pass.
- 11.2 records the ten-step derivation and its valid and invalid values as G27.08 evidence; no
  other acceptance gate is claimed by this plan.
- Update `curriculum.ts` with the two lesson entries, `curriculum.test.ts`, the coverage table,
  README, provenance, the counts block, the acceptance-gate evidence, OI-049 and this audit.

After both lessons, expect 61 sources, 10 licences, 76 references, 16 lessons, 28 reviewed inventory
rows, 21 reviewed and 70 planned concepts, 35 modules without content, 42 document groups and 71
source cards. The three new records add two TypeScript source records, one arXiv record and two
snapshots; the existing category PDF is reused. Snapshot files rise from 66 to 68, source snapshots
from 55 to 57, TypeScript records from 11 to 13 and arXiv records from 1 to 2.

## 9. M12: Initial and terminal objects

Phase D, baseline topic 16. Two lessons.

Status 2026-12-13: both lessons are written in both languages. Lesson 12.1 cites its four records,
`curriculum.ts` marks 12.1 authored, and its editorial row is reviewed. Lesson 12.2 cites the four
records for `never`, `null`/`undefined`, `void` and the runtime `undefined` value; its editorial row
is reviewed. This section fixes the lesson split, the source records and the work before both
lessons. It is not a review. The module summary already says "Unit as terminal, never as
initial, and the difference between a type and a runtime event."

| Lesson | Title | Concept |
|---|---|---|
| M12.L1 | Initial and terminal objects | `C-INITIAL-TERMINAL` |
| M12.L2 | Never, void and unit | `C-NEVER-UNIT` |

Module prerequisite: M11. Concept prerequisite: `C-LITERAL-TAGS`, reviewed in M11.L1. M12.L1 needs
M11.L2 (it uses the payment type and the `never` branch from 11.2), and M12.L2 needs M12.L1.
`C-INITIAL-TERMINAL` is assessed with `M12.L1.P3`;
`C-NEVER-UNIT` is assessed with `M12.L2.P3`.

The shared preflight in section 2 applies to both lessons.

### Concept order

The registry already lists the two concepts in teaching order:
`C-INITIAL-TERMINAL` needs `C-LITERAL-TAGS`, and `C-NEVER-UNIT` needs `C-INITIAL-TERMINAL`. No
registry edit is needed. Run the registry check before the first lesson.

### Access before a learner can take M12

The chapter route unlocks a module only when M11 is PASSED. M05 to M07 have no content, M08.L2 is
missing, and M12 has no reviewed assessment (OI-026). The chapter route and the preview routes
stay locked. This does not block writing the lessons.

### What each lesson teaches

M12.L1:

- an initial object `0`: exactly one map from it to every object; in Set, the empty set, and the
  empty function is the only map from it;
- a terminal object `1`: exactly one map from every object to it; in Set, any singleton, and the
  constant map is the only map to it; all initial objects are isomorphic, and all terminal objects
  are isomorphic;
- the finite cardinalities: `|0| = 0`, `|1| = 1`, `|0 → A| = 1`, `|A → 1| = 1`, `|A → 0| = 0`
  when `A` has a value, and `|1 → A| = |A|`; a finite literal union such as
  `'monthly' | 'annual'` has two values, so it is neither `0` nor `1`, which connects the
  cardinalities to M11.L1;
- the type-algebra identities `A × 1 ≅ A` and `A + 0 ≅ A`, using the product from M10 and the sum
  from M11;
- TypeScript: `never` is the empty type and the bottom type, `undefined` is a one-value type under
  `strictNullChecks`, and a course `type Unit = undefined` names the terminal type;
  `absurd<T>(_value: never): T` is an empty function, and `toUnit<A>(_value: A): Unit` is the
  constant function;
- the mathematical property and the TypeScript representation stay separate: the compiler checks
  assignability, not that there is exactly one function; functions are compared by their results,
  and `any` is excluded from the model;
- a fictional pension example with an impossible pension state (a `never` value) and a fixed
  acknowledgement (a `Unit` value), without introducing `Option`.

M12.L2:

- `never` has no values, is assignable to every type, and no type other than `never` is assignable
  to it; `T | never` is `T`; a function with return type `never` must not return normally: it
  throws, loops, or returns another `never` expression;
- `void` is a return-type marker for a function that returns no useful value; a function that
  reaches its end without a `return` produces `undefined` at runtime; `void` and `undefined` are
  different types; a literal function annotated `(): void` must not return a value, while a
  contextual `() => void` callback may return a value that is ignored;
- a unit type has exactly one value; `undefined` and `null` are one-value types under
  `strictNullChecks`, and they are distinct; under `strictNullChecks` both are assignable to `any`
  and `unknown`, and `undefined` is also assignable to `void`; without `strictNullChecks` both are
  assignable to almost every type, but not to `never`, so the compiler does not model the
  null/undefined distinction;
- `undefined` as unit is a representation choice: a missing property also reads as `undefined`, so
  the type alone does not say why; a tag, or the Option type in M38, keeps absence and unit apart;
- a type is not a runtime event: `never` has no runtime value, `void` is erased, and `undefined`
  and `null` are values; a `never` check is compile-time, and a missing JSON property or a function
  without `return` produces `undefined` at runtime;
- a fictional payment failure and acknowledgement, extending `pension-lab` from M11.

Both lessons use `pension-lab` from M11. The delta is `src/units.ts` and `test/units.test.js`; the
tests import the emitted files, as lesson 11.2 does. No new package and no new dependency.

### Sources to retrieve

| Record | Page and section | Claim |
|---|---|---|
| `SRC-CT4P-INITIAL` | Ahrens and Wullaert, *Category Theory for Programming*, arXiv:2209.01259v2, section 5.1 "Initial Objects" | An object is initial when there is exactly one morphism from it to every object. |
| `SRC-CT4P-TERMINAL` | Same paper, section 5.2 "Terminal Objects" | An object is terminal when there is exactly one morphism to it from every object. |
| `SRC-TS-NEVER` | TypeScript 2.0 release notes, "The never type" | `never` is the type of values that never occur; it is assignable to every type, and no other type is assignable to it. |
| `SRC-TS-NULL-UNDEFINED` | TypeScript 2.0 release notes, "Null- and undefined-aware types" | `null` and `undefined` are special types with those values; under `strictNullChecks` they are distinct and not assignable to other types, except that both are assignable to `any` and `unknown`, and `undefined` is also assignable to `void`. |
| `SRC-TS-VOID` | TypeScript Handbook, "More on Functions", section "void" | `void` is the return type of a function that does not return a value; a function with no return produces `undefined` in JavaScript, but `void` and `undefined` are not the same type. |
| `SRC-MDN-UNDEFINED` | MDN, `undefined`, section "Description" | `undefined` is a primitive value; an unassigned variable and a function that returns no value produce it. |

Four records are new before lesson 12.1: the two category-theory records and the two TypeScript 2.0
records. They stay unused until lesson 12.1 cites them, so `check:counts` reports them as unused
and the counts block as stale until that lesson lands. Two more join lesson 12.2: the `void`
record and the MDN `undefined` record, with the same rule. Run `npm run report:counts` after each
lesson to refresh the block.

Store these bytes unchanged and record their hashes:

- `sources/snapshots/ct4p-products.pdf` already holds sections 5.1 and 5.2; reuse it and its hash.
- `sources/snapshots/typescript-2-0-release-notes.html` from
  `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-2-0.html`;
- `sources/snapshots/typescript-functions.html` from
  `https://www.typescriptlang.org/docs/handbook/2/functions.html`;
- `sources/snapshots/mdn-undefined.html` from
  `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/undefined`.

No new licence is needed. The TypeScript pages reuse `CC-BY-4.0-TS`; the MDN page reuses
`CC-BY-SA-2.5`; the PDF reuses `CC-BY-SA-4.0`.

Use the shared fields in section 2, with these fixed values:

- `SRC-CT4P-INITIAL`: arXiv, version `arXiv:2209.01259v2, 2026-03-05`, URL
  `https://arxiv.org/pdf/2209.01259`, retrieved `2026-12-13`, `via` `official-site`, method that
  reuses the stored PDF unchanged, attribution from `SRC-CT4P-PRODUCTS`, concepts `initial-object`
  and `universal-property`, section `5.1 Initial Objects`, anchor `S5.1`, excerpt "We say that an
  object of a category C is initial if it has a unique morphism to any object in the category:";
- `SRC-CT4P-TERMINAL`: same fields, section `5.2 Terminal Objects`, anchor `S5.2`, concepts
  `terminal-object` and `universal-property`, excerpt "Let C be a category. An object B ∈ C0 is
  terminal (or final) if there is exactly one morphism to B from any object A ∈ C0.";
- `SRC-TS-NEVER`: Microsoft, title `TypeScript 2.0`, version `TypeScript 2.0 release notes`, URL
  `https://www.typescriptlang.org/docs/handbook/release-notes/typescript-2-0.html#the-never-type`,
  section `The never type`, anchor `the-never-type`, snapshot
  `sources/snapshots/typescript-2-0-release-notes.html`, retrieved `2026-12-13`, `via`
  `official-site`, method `curl -L --compressed; the HTML response is stored unchanged`, concepts
  `never` and `bottom-type`, excerpt "The `never` type represents the type of values that never
  occur.", licence `CC-BY-4.0-TS`, and the Microsoft attribution already used by
  `SRC-TS-LITERAL-TYPES`;
- `SRC-TS-NULL-UNDEFINED`: same page, section `Null- and undefined-aware types`, anchor
  `null--and-undefined-aware-types`, concepts `null`, `undefined` and `strict-null-checks`,
  excerpt "TypeScript has two special types, Null and Undefined, that have the values `null` and
  `undefined` respectively.";
- `SRC-TS-VOID`: Microsoft, title `More on Functions`, version `TypeScript 7.0.2 documentation`,
  URL `https://www.typescriptlang.org/docs/handbook/2/functions.html#void`, section `void`, anchor
  `void`, snapshot `sources/snapshots/typescript-functions.html`, retrieved `2026-12-13`, `via`
  `official-site`, same method and attribution, concepts `void` and `return-type`, excerpt "`void`
  represents the return value of functions which don't return a value.";
- `SRC-MDN-UNDEFINED`: Mozilla, title `undefined`, version `MDN Web Docs, retrieved 2026-12-13`,
  URL `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/undefined`,
  section `Description`, anchor `Description`, snapshot `sources/snapshots/mdn-undefined.html`,
  retrieved `2026-12-13`, `via` `official-site`, same method, concepts `undefined` and
  `runtime-value`, licence `CC-BY-SA-2.5`, attribution from `SRC-MDN-JSON-PARSE`, excerpt "A
  variable that has not been assigned a value is of type `undefined`."

Use the first sentence of each section as the excerpt and set `revision` to `null`. The two
TypeScript 2.0 records share one snapshot and one document group. TypeScript 2.0 predates
`unknown`, and its text says `null` and `undefined` are assignable only to themselves and `any`.
Under the pinned TypeScript 7.0.2 both are also assignable to `unknown`, and in non-strict mode
they are assignable to almost every type but not to `never`. The record's claim and the lesson
state the current rule; they do not copy the 2016 absolute. This is an adaptation, not a quotation.

### Verification before the text

Build the examples in a scratch `pension-lab` from M11 and record the exact output:

- `npx tsc --noEmit` with the M03 `tsconfig.json` and a compile-only fixture: `never` assigns to
  `string` and `number`, `// @ts-expect-error` rejects a string assigned to `never`, `undefined`
  assigns to a `Unit` alias and to `void`, `null` does not assign to `undefined`, and a literal
  `(): void` function that returns a number is an error while a contextual `() => void` callback
  that returns a number is accepted;
- `npx tsc`, then `node --test test/units.test.js`;
- at least eight runtime tests: `toUnit` returns `undefined` for a value, `absurd` throws,
  `noReturn` returns `undefined`, `null` and `undefined` stay distinct, a missing JSON property
  reads as `undefined`, a payment failure throws, an acknowledgement returns `undefined`, and a
  `void` logger returns `undefined`;
- every source locator and hash through `npm run validate:provenance` after the records are added.

Every code block must compile under TypeScript 7.0.2. The pension payment is fictional and
labelled (R-A03). Do not claim a browser type check: the page has no TypeScript compiler (OI-035).

### Before lesson 12.1

1. Confirm the concept registry: `C-INITIAL-TERMINAL` and `C-NEVER-UNIT` are planned for M12 with
   the prerequisites above. No edit is expected; run the registry tests. Done 2026-12-13: the
   registry already lists both concepts, and the tests pass.
2. Add `M12.L1` and `M12.L2` to `curriculum.ts` with `authored: false`. The curriculum page then
   counts two lessons and none written, and the module page says two more lessons are planned. The
   authored list in `curriculum.test.ts` does not change until a lesson file exists. Done 2026-12-13:
   both entries are in place.
3. Add `SRC-CT4P-INITIAL`, `SRC-CT4P-TERMINAL`, `SRC-TS-NEVER` and `SRC-TS-NULL-UNDEFINED` with
   their snapshots and hashes; run provenance. Do not add the `void` or MDN records yet; they
   belong to 12.2. Done 2026-12-13: the four records and the TypeScript 2.0 snapshot are stored,
   and provenance passes with four unused records.
4. Add `src/units.ts` and `test/units.test.js`, and extend `src/type-checks.ts`, in the scratch
   `pension-lab`; run the compile-only and runtime checks above, then record the exact output and
   the version pins. Done 2026-12-13: `tsc --noEmit` 0, `tsc` 0, six tests pass; without the
   directives the fixture gives TS2322 three times.
5. Write `m12.l1.json` in both languages, set `M12.L1` to `authored: true`, add its four source
   refs and its editorial row, and run the four checks plus `check:bank` and `check:counts`. Done
   2026-12-13: both languages, three practice items, the four cited records and a reviewed
   editorial row. The four checks, `check:bank` and `check:counts` pass; the block shows 65
   sources, 80 references, 17 lessons and 29 reviewed rows.
6. Before 12.2, add `SRC-TS-VOID` and `SRC-MDN-UNDEFINED`, extend `src/units.ts` and
   `test/units.test.js`, then write 12.2 with its four source refs. The suite gains a bilingual
   M12.L2 preview test. Done 2026-12-13: both records and snapshots are stored; `units.ts` gains
   `failPayment`, `noReturn` and `logPayment`; the scratch has eleven passing tests; 12.2 cites all
   four records; the preview test is in `tests/e2e/smoke.spec.ts`.

### Assessment and review

- Three objectives per lesson, and three practice items per lesson.
- One practice item per concept is the assessment: `C-INITIAL-TERMINAL` in M12.L1.P3 and
  `C-NEVER-UNIT` in M12.L2.P3. M12.L2.P3 asks the learner to classify `0`, `1`, `null`,
  `undefined`, `void` and `never`.
- No exercise is planned. The chapter route is locked, and the preview route cannot show the
  interactive editor, so the practice items carry the assessed work.
- Review both languages with separate agents, fix every material defect, then recheck. The
  reviewers are agents, not people, and share this conversation.
- Add editorial rows and set them to `reviewed` only after the reviews pass.
- M12.L1 and M12.L2 supply the distinct explanations for `0`, `1`, `null`, `undefined`, `void`
  and `never` that G27.05 asks for. G27.06 and G28.14 gain the 0 and 1 cardinalities and the
  identities `A × 1 ≅ A` and `A + 0 ≅ A`, but they stay PARTIAL: general isomorphisms are M14, and
  the dimension algebra is M22.
- G27.13 gains another universal-property example but stays PARTIAL until M14. G27.14 gains the
  `strictNullChecks`, no-`any` and compile-time versus runtime assumptions and is now MET: 12.2
  adds `null`, `void` and runtime events.
- M12 does not introduce `Option` or `Result`. The registry has no Option concept for M12, and
  M38 owns G26.06, G27.09 and G27.10.
- The bilingual M12.L2 preview test is in `tests/e2e/smoke.spec.ts`, like the M10.L2 and M11.L2
  tests.
- Update `curriculum.ts` with the two lesson entries, `curriculum.test.ts`, the coverage table,
  README, provenance, the counts block, the acceptance-gate evidence, OI-049 and the editorial
  audit.
- Done 2026-12-13: `sources.test.ts` has 67 records and 45 document groups; `smoke.spec.ts` has 77
  source cards and 33 tests; the browser-test documents name 33 tests.

After 12.1 only, the tree has 65 sources, 80 references, 17 lessons, 29 reviewed inventory rows,
22 reviewed and 69 planned concepts, and 34 modules without content. After both lessons, expect
67 sources, 10 licences, 84 references, 18 lessons, 30 reviewed
inventory rows, 23 reviewed and 68 planned concepts, 34 modules without content, 45 document
groups and 77 source cards. The six new records add three TypeScript records, one MDN record and
two arXiv records; three new snapshots are stored and the existing category PDF is reused.
Snapshot files rise from 68 to 71, source snapshots from 57 to 60, TypeScript records from 13 to
16, MDN records from 2 to 3 and arXiv records from 2 to 4. The browser suite rises from 32 to 33
tests (14 smoke and 19 responsive).

## 10. M13: Exponential objects

Phase D, baseline topic 17. Two lessons.

Status 2026-12-14: both lessons are written in both languages. The pre-work added `M13.L1` and
`M13.L2` to `curriculum.ts` and stored `SRC-CTFP-EXPONENTIALS` and `SRC-TS-FUNCTION-TYPES`;
lesson 13.2 added `SRC-CTFP-CURRYING`. Lesson 13.1 cites the first two records, and lesson 13.2
cites the currying and function-type records. `C-EXPONENTIALS` is reviewed with `M13.L1.P3`, and
`C-CURRYING` with `M13.L2.P3`; both editorial rows are reviewed.

| Lesson | Title | Concept |
|---|---|---|
| M13.L1 | Function types and exponential objects | `C-EXPONENTIALS` |
| M13.L2 | Currying and partial application | `C-CURRYING` |

Module prerequisite: none; M13 is the entry point of the reviewed pilot because M01 to M12 have no
reviewed assessment. The lesson metadata has no M12 prerequisite; `M13.L1` recalls M12.L2 as
background, and `M13.L2` needs `M13.L1`. Concept prerequisite: `C-NEVER-UNIT`, reviewed in
M12.L2, stays in the concept registry as the teaching order. `C-EXPONENTIALS` is assessed with
`M13.L1.P3`; `C-CURRYING` with `M13.L2.P3`. No registry edit was needed; the registry listed both
planned concepts for M13. The registry tests pass; both concepts are now reviewed.

The shared preflight in section 2 applies.

### Access before a learner can take M13

M13 is the entry point of the reviewed pilot and has no module prerequisite, because M01 to M12
have no reviewed assessment. On fresh progress the dashboard start card opens `/en/chapter/M13`;
the learner completes both M13 lessons, follows the chapter assessment link to
`/en/assessment/M13`, and passing it unlocks M14. After the pass the dashboard next card shows
M14 under "Continue where you stopped". The preview routes for M13 are also open without
progress. M12 and earlier remain locked because M05 to M07 have no content and no
module before M13 has a reviewed assessment (OI-026).

### What each lesson teaches

M13.L1:

- a function type `A → B` is a type of values, not only a morphism; in Set it is the set of all
  functions from `A` to `B`, written `B^A`;
- evaluation `eval: B^A × A → B`, with `eval(f, a) = f(a)`;
- the universal property: for every `g: C × A → B` there is exactly one
  `curry(g): C → B^A` with `eval ∘ (curry(g) × id_A) = g`; the equation states it in words,
  and the visual diagram is IC06, still planned;
- finite cardinality `|B^A| = |B|^|A|`; examples: `Bool → Bool` has four functions,
  `A → Unit` has one, `Never → A` has one, `Unit → A` has `|A|`, and `A → Never` has none when
  `A` has a value; these connect to M12. The plan first said `Unit → A` has one; that was wrong,
  and lesson 13.1 uses the derived count `|A|`, as lesson 12.1 states;
- TypeScript: function type expressions such as `(participant: Participant) => number`, a type
  alias, parameter and return types, and assignability; a function type is an object type, and the
  compiler does not prove totality or mathematical correctness;
- a fictional `PaymentRule` that maps a participant to a monthly amount; the lesson keeps the rule
  as one value and does not introduce `Option`.

M13.L2:

- currying: `(A × B) → C` corresponds to `A → (B → C)`; `curry` and `uncurry` are inverse
  transformations under the stated equality;
- partial application: fixing the first argument returns a function; a closure keeps the fixed
  value; the final call supplies the second argument;
- the evaluation and universal property from 13.1 explain why the two function types are
  equivalent; finite cardinality gives the same count;
- TypeScript: returning a function, function-typed parameters, generic `curry` and `uncurry`, and
  tests on both round trips; the compiler checks types, not the equality of all functions;
- a fictional contribution rule `(plan, salary) => amount`, curried by plan and then applied to a
  salary; the lesson labels the rule fictional and keeps the arithmetic exact.

Both lessons use `pension-lab` from M12. The delta is `src/exponentials.ts`, `src/currying.ts`,
`test/exponentials.test.js` and `test/currying.test.js`; the tests import the emitted files. No new
package and no new dependency.

### Sources to retrieve

The existing `SRC-CT4P-PRODUCTS` PDF holds sections 5.1 to 5.4 only. It has no section on
exponential objects. Do not add an invented `SRC-CT4P-EXPONENTIALS` record and do not cite a
section 5.5 from that paper. Use *Category Theory for Programmers* for the exponential and currying
claims.

| Record | Page and section | Claim |
|---|---|---|
| `SRC-CTFP-EXPONENTIALS` | *Category Theory for Programmers*, chapter 9, section 9.1 "Universal Construction" | A function object `a ⇒ b` has an evaluation map `eval: (a ⇒ b) × a → b`, and every `g: z × a → b` factors through it by exactly one `h: z → (a ⇒ b)`. |
| `SRC-CTFP-CURRYING` | Same book, section 9.2 "Currying" | A function `(A × B) → C` corresponds to `A → (B → C)`; currying and uncurrying are inverse. |
| `SRC-TS-FUNCTION-TYPES` | TypeScript, "More on Functions", section "Function Type Expressions" | A function type expression describes the parameter and return types of a function value. |

All three records are stored and cited. M13.L1 cites `SRC-CTFP-EXPONENTIALS` and
`SRC-TS-FUNCTION-TYPES`; M13.L2 cites `SRC-CTFP-CURRYING` and `SRC-TS-FUNCTION-TYPES`. That is
four references in total. The TypeScript record reuses the stored typescript-functions.html; the
two book records share one new PDF and one document group.

The book is *Category Theory for Programmers*, by Bartosz Milewski, compiled by Igal Tabachnik,
version February 14, 2020, licensed CC BY-SA 4.0. Its table of contents lists 9.1 Universal
Construction, 9.2 Currying, 9.3 Exponentials and 9.5.5 Exponentials of Exponentials. Section 9.1
constructs the function object and states `eval` and the universal factorization; section 9.3
names the same object the exponential and counts finite function spaces. Store
`https://s3.amazonaws.com/milewski-ctfp-pdf/category-theory-for-programmers.pdf` unchanged as
`sources/snapshots/ctfp.pdf`, record its SHA-256, and reuse the existing `CC-BY-SA-4.0` licence
record. Do not add a new licence.

The TypeScript record uses the existing `sources/snapshots/typescript-functions.html` and its
SHA-256 `e206ba...` (full hash in the manifest); use section `Function Type Expressions`, anchor
`function-type-expressions`, and the excerpt "The simplest way to describe a function is with a
function type expression." It reuses `CC-BY-4.0-TS`.

Use the shared fields in section 2. For the two book records, use the publisher `Bartosz Milewski`,
the title above, the version, the URL, retrieved `2026-12-13`, via `official-site`, method
`curl -L --compressed; the PDF response is stored unchanged`, concepts `exponential-objects`,
`evaluation` and `universal-property` for 9.3 and `currying`, `uncurrying` and
`higher-order-functions` for 9.2, and the first sentence of each section as the excerpt. For
`SRC-TS-FUNCTION-TYPES`, use the TypeScript 7.0.2 documentation fields, concepts `function-types`,
`type-aliases` and `higher-order-functions`, and the Microsoft attribution from `SRC-TS-VOID`.

### Verification before the text

Build the examples in a scratch `pension-lab` from M12 and record the exact output:

- `npx tsc --noEmit` with the M03 `tsconfig.json` and a compile-only fixture: a function type
  accepts a matching function, a function type rejects the wrong return type, and a curried
  function assigns to a function that returns a function;
- `npx tsc`, then `node --test test/exponentials.test.js test/currying.test.js`;
- at least eight runtime tests: evaluation, one constant function, one empty function for a
  `never` input, `curry`, `uncurry`, both round trips, partial application, and a fictional
  pension rule;
- every source locator and hash through `npm run validate:provenance` after the records are added.

Every code block must compile under TypeScript 7.0.2. The pension rule is fictional and labelled
(R-A03). Do not claim a browser type check: the page has no TypeScript compiler (OI-035).

### Before lesson 13.1

1. Confirm the concept registry: `C-EXPONENTIALS` needs `C-NEVER-UNIT`, and `C-CURRYING` needs
   `C-EXPONENTIALS`. Done 2026-12-13: the registry lists both; the tests pass. `C-EXPONENTIALS`
   moved to reviewed with `M13.L1.P3` when 13.1 landed.
2. Add `M13.L1` and `M13.L2` to `curriculum.ts` with `authored: false`. Done 2026-12-13: both
   entries are in place; `M13.L1` is authored now that its file exists.
3. Add `SRC-CTFP-EXPONENTIALS` and `SRC-TS-FUNCTION-TYPES` with the new PDF snapshot and the
   reused TypeScript snapshot; run provenance. Done 2026-12-13: both are stored; 13.1 cites them,
   so neither record is unused.
4. Add `src/exponentials.ts` and its tests in the scratch `pension-lab`; run the compile-only and
   runtime checks, then record the output and pins. Done 2026-12-14: `tsc --noEmit` 0, `tsc` 0,
   six tests pass; without the directive the wrong return is TS2322. The currying file and its
   tests join 13.2.
5. Write `m13.l1.json` in both languages, set `M13.L1` to `authored: true`, add its source refs and
   editorial row, and run the four checks plus `check:bank` and `check:counts`. Done 2026-12-14:
   both languages, three objectives, 16 example steps, six tests, three practice items, the two
   cited records and the editorial row. The four checks and `check:bank` pass after the review; the
   separate-agent audit corrected the citation from 9.3 to 9.1 and added the M14 connection.
6. Before 13.2, add `SRC-CTFP-CURRYING`, extend the scratch currying tests, write `m13.l2.json`
   with its source refs and editorial row, and add a bilingual M13.L2 preview test. Done
   2026-12-14: the currying record and the stored PDF are in place; the scratch has six passing
   tests; 13.2 cites both records; the preview test is in `tests/e2e/smoke.spec.ts`. The file
   defines 34 tests (15 smoke and 19 responsive); on 2026-12-14 all 34 passed.

### Assessment and review

- Three objectives per lesson, and three practice items per lesson.
- One practice item per concept is the assessment: `C-EXPONENTIALS` in M13.L1.P3 and
  `C-CURRYING` in M13.L2.P3.
- No exercise is planned. The chapter route is locked, and the preview route cannot show the
  interactive editor, so the practice items carry the assessed work.
- Review both languages with separate agents, fix every material defect, then recheck. The
  reviewers are agents, not people, and share this conversation.
- Add editorial rows and set them to `reviewed` only after the reviews pass.
- M13 supplies exponential objects and currying for G27.06 and adds function-type evidence to
  G27.13; both gates stay PARTIAL until M14 supplies the general theory. Do not claim G27.06 or
  G27.13 as MET.
- Update `curriculum.ts`, `curriculum.test.ts`, the coverage table, README, provenance, the counts
  block, the acceptance-gate evidence, OI-049 and the editorial audit.
- After both lessons, the tree has 70 sources, 10 licences, 88 references, 20 lessons, 32 reviewed
  inventory rows, 25 reviewed and 66 planned concepts, 33 modules without content, 46 document
  groups, 80 source cards and 34 browser tests (15 smoke and 19 responsive). The 34-test browser
  suite passed on 2026-12-14 (34 passed, 1.6m), including the M13.L2 preview and the 80-card count. The new PDF already raised snapshot files from 71
  to 72 and source snapshots from 60 to 61 during pre-work; the TypeScript record raised Microsoft
  records from 16 to 17. All three stay there. The new book adds two records in one document
  group. No new licence is added.

## 11. M14: Universal properties and isomorphisms

Phase D, baseline topics 18 and 19. Two lessons.

Status 2026-12-14: lessons 14.1 and 14.2 are written in both languages. `M14.L1` and `M14.L2`
are in `curriculum.ts` with `authored: true`; `SRC-CTFP-CCC` and
`SRC-CTFP-EXPONENTIAL-ALGEBRA` are stored. Lesson 14.1 cites `SRC-CTFP-CCC`,
`SRC-CTFP-EXPONENTIALS` and `SRC-TS-FUNCTION-TYPES`, and `C-UNIVERSAL-PROPERTIES` is reviewed
with `M14.L1.P3`; its editorial row is reviewed. Lesson 14.2 cites
`SRC-CTFP-EXPONENTIAL-ALGEBRA`, `SRC-CTFP-CCC` and `SRC-TS-FUNCTION-TYPES`, and
`C-ISOMORPHISMS` is reviewed with `M14.L2.P3`. The algebra record is cited, so the count check
can write the block again. Both editorial rows are reviewed after separate-agent audits.
This section fixes the lesson split, the sources, the browser test and the reviews.

| Lesson | Title | Concept |
|---|---|---|
| M14.L1 | Cartesian closed categories | `C-UNIVERSAL-PROPERTIES` |
| M14.L2 | Isomorphisms and equivalent representations | `C-ISOMORPHISMS` |

Module prerequisite: M13. Concept prerequisite: `C-CURRYING`, reviewed in M13.L2. M14.L1 needs
M13.L2; M14.L2 needs M14.L1. `C-UNIVERSAL-PROPERTIES` is assessed with `M14.L1.P3`;
`C-ISOMORPHISMS` with `M14.L2.P3`. The registry already lists both concepts as planned for M14, so
no new concept id is needed. The pre-work added both lesson entries with `authored: false`.

The shared preflight in section 2 applies.

### Access before a learner can take M14

M14 unlocks only when M13 is PASSED, and its preview routes stay locked until then. A fresh
learner reaches M14 by completing both M13 lessons and passing the reviewed M13 assessment; M14
has its own reviewed assessment and requires both M14 lessons to pass.

### What each lesson teaches

M14.L1:

- a Cartesian closed category has a terminal object, a binary product for every pair of objects
  and an exponential for every pair; `Set` is one example, and the definition lists structure, not
  a new type;
- evaluation `eval: B^A × A → B`, with `eval(f, a) = f(a)`, and the universal property: for every
  `g: C × A → B` there is exactly one `h: C → B^A` with `eval ∘ (h × id_A) = g`; this repeats the
  property from 13.1 in the general setting;
- the simply typed lambda calculus model: objects are types, morphisms are functions, pairing and
  projection are the product structure, and abstraction and application are the exponential
  structure; `curry` is the abstraction rule;
- TypeScript: function types, function-typed parameters and functions that return functions; the
  compiler checks types, not totality, purity or the equations; `any`, side effects and non-total
  functions stay outside the model;
- a bicartesian closed category adds the initial object, coproducts and distributivity. This
  connects M11 and M12, and it does not claim that TypeScript is a category;
- a fictional quote rule over a rate band and a salary; `eval` after `curry` returns the rule, and
  `curry` after `eval` returns the configured function. The rule is the course's own.

M14.L2:

- an isomorphism is a pair of morphisms `f: A → B` and `g: B → A` with `g ∘ f = id_A` and
  `f ∘ g = id_B`; it is not a property of one function, and `A ≅ B` names the pair;
- type algebra as isomorphisms: `A^0 ≅ 1`, `A^1 ≅ A`, `1^A ≅ 1`, `A^(B + C) ≅ A^B × A^C`,
  `(A^B)^C ≅ A^(B × C)` and `(A × B)^C ≅ A^C × B^C`, each with its two maps and both round trips;
- the product and sum identities `A × 1 ≅ A` and `A + 0 ≅ A` from M12, now stated as isomorphisms
  with explicit converters;
- TypeScript: `readonly [Plan, Unit]` and `Plan`, `Either<Plan, Never>` and `Plan`, and
  `(rate: Rate) => readonly [A, B]` and `readonly [(rate: Rate) => A, (rate: Rate) => B]`, with
  explicit `to` and `from` functions and round-trip tests; structural typing does not prove an
  isomorphism, and M15 studies assignability;
- the compiler checks the types and the invalid lines; it does not prove a round trip for every
  input. The tests check samples, and the algebraic proof covers all inputs;
- the finite counts agree on both sides of each identity, so the lesson can check its arithmetic
  on small sets before it writes the converters.

Both lessons use `pension-lab` from M13. The delta is `src/ccc.ts`, `src/isomorphisms.ts`,
`test/ccc.test.js` and `test/isomorphisms.test.js`; the tests import the emitted files. No new
package and no new dependency.

### Sources to retrieve

Two records are new. Both reuse `sources/snapshots/ctfp.pdf`, its SHA-256 and `CC-BY-SA-4.0`.
Do not fetch the PDF again and do not add a new licence.

| Record | Section | Claim |
|---|---|---|
| `SRC-CTFP-CCC` | *Category Theory for Programmers*, section 9.4 "Cartesian Closed Categories" | A Cartesian closed category contains the terminal object, a product of any pair of objects and an exponential for any pair of objects. |
| `SRC-CTFP-EXPONENTIAL-ALGEBRA` | Same book, section 9.5 "Exponentials and Algebraic Data Types" | The basic algebraic identities for zero, one, sums, products and exponentials hold as isomorphisms in any bicartesian closed category. |

M14.L1 cites `SRC-CTFP-CCC`, `SRC-CTFP-EXPONENTIALS` for `eval` and the universal property, and
`SRC-TS-FUNCTION-TYPES` for the function type. M14.L2 cites `SRC-CTFP-EXPONENTIAL-ALGEBRA`,
`SRC-CTFP-CCC` and `SRC-TS-FUNCTION-TYPES`. That is six references and two new records. The two
book records share one document group, so the total stays 46.

Reused records:

| Record | Locator | Claim |
|---|---|---|
| `SRC-CTFP-EXPONENTIALS` | Section 9.1 "Universal Construction" | The evaluation map and the universal factorization of a function object. |
| `SRC-TS-FUNCTION-TYPES` | "Function Type Expressions" | A function type expression describes the parameter and return types of a function value. |

The book is *Category Theory for Programmers*, by Bartosz Milewski, compiled by Igal Tabachnik,
version February 14, 2020. Section 9.4 states the three requirements and the simply typed lambda
calculus model. Section 9.5 lists the identities in 9.5.1 to 9.5.6 and says that equality becomes
isomorphism. Use the publisher `Bartosz Milewski`, the existing URL and snapshot, retrieved
`2026-12-13`, and the sentence or list that states each claim as the excerpt. Concepts for 9.4 are
`cartesian-closed-category`, `terminal-object`, `products` and `exponentials`; concepts for 9.5 are
`isomorphisms`, `type-algebra` and `exponentials`. The records rejoin `CC-BY-SA-4.0`.

Run `npm run validate:provenance` after each record. An unused record is reported until its lesson
cites it, as with `SRC-CTFP-CURRYING` before lesson 13.2. That report is expected, and it is not a
reason to cite a record in a lesson that does not use it.

### Verification before the text

Build the examples in a scratch `pension-lab` from M13 and record the exact output:

- `npx tsc --noEmit` with the M03 `tsconfig.json` and a compile-only fixture: `eval` after `curry`
  keeps the rule, a function to `Unit` type-checks, and a wrong argument to the quote rule is an
  expected error;
- `npx tsc`, then `node --test test/ccc.test.js test/isomorphisms.test.js`;
- at least six runtime tests for 14.1: both directions of the evaluation equation on two inputs, a
  function to the terminal object, and a curried quote rule;
- at least eight runtime tests for 14.2: both round trips for `A × 1 ≅ A`, `A + 0 ≅ A`,
  `(A × B)^C ≅ A^C × B^C` and `(A^B)^C ≅ A^(B × C)` (curry and uncurry), with at least two inputs
  where the type allows it;
- a compile-only fixture for 14.2: a converter that returns `number` where `Plan` is required gives
  TS2322; the M14.L2 preview test checks one `@ts-expect-error`;
- every source locator and hash through `npm run validate:provenance` after the records are added.

Every code block must compile under TypeScript 7.0.2. The quote rule is fictional and labelled
(R-A03). Do not claim a browser type check: the page has no TypeScript compiler (OI-035).

### Before lesson 14.1

1. Confirm the concept registry: `C-UNIVERSAL-PROPERTIES` needs `C-CURRYING`, and
   `C-ISOMORPHISMS` needs `C-UNIVERSAL-PROPERTIES`. The registry lists both as planned for M14; the
   tests pass. Change neither concept at plan time. Done 2026-12-14: `C-UNIVERSAL-PROPERTIES` moved
   to reviewed with 14.1; `C-ISOMORPHISMS` is still planned.
2. Add `M14.L1` and `M14.L2` to `curriculum.ts` with `authored: false`, and add nothing to the
   authored list in `curriculum.test.ts` until each file exists. Done 2026-12-14: both entries are
   in place; `M14.L1` is authored now, and `M14.L2` remains false.
3. Add `SRC-CTFP-CCC` and `SRC-CTFP-EXPONENTIAL-ALGEBRA` with the shared `ctfp.pdf` snapshot and
   hash; run provenance. Both records stay unused until their lessons cite them. Done 2026-12-14:
   both records are stored; provenance reports 72 sources and two unused records. The count check
   reports the same two records and does not rewrite the block until 14.2 cites the algebra record.
4. Build `src/ccc.ts` and its tests in the scratch `pension-lab`; run the compile-only and runtime
   checks, then record the output and pins. Done 2026-12-14: `tsc --noEmit` 0, `tsc` 0 and six
   tests pass; without the directive the salary line is TS2345.
5. Write `m14.l1.json` in both languages, set `M14.L1` to `authored: true`, add `M14.L1` to the
   authored list, move `C-UNIVERSAL-PROPERTIES` to reviewed with `M14.L1.P3`, add its editorial
   row. Run typecheck, test and build, and `check:bank`; `validate:content` and `check:counts`
   remain red because the algebra record is still unused. Done 2026-12-14: both languages, three
   objectives, four sections, 14 example steps, six tests, three practice items and the three
   cited records. Typecheck, test, build and `check:bank` pass; the count checks stay red on the
   unused algebra record and the stale block.
6. Run one separate-agent audit. Fix every material defect, set the row to `reviewed`, add the
   audit section, and update G27.06, G27.13 and G27.15. Rerun typecheck, test and build; the count
   checks remain red until 14.2. Done 2026-12-14: the audit fixed the cumulative `curry` import,
   renamed the second test and added the M13 link. The row is reviewed; typecheck, test, build and
   `check:editorial` pass.

### Before lesson 14.2

1. Build `src/isomorphisms.ts` and its tests; run the compile-only and runtime checks. Done
   2026-12-14: four code steps and eight round-trip tests. `tsc --noEmit` 0, `tsc` 0 and 14
   cumulative tests pass; without the directive the converter line is TS2322.
2. Write `m14.l2.json` in both languages, set `M14.L2` to `authored: true`, add `M14.L2` to the
   authored list, move `C-ISOMORPHISMS` to reviewed with `M14.L2.P3`, and add its editorial row.
   Done 2026-12-14: 3 objectives, 4 sections, 18 example steps, 8 tests, 3 practice items and 3
   cited records. The curriculum and concept registry are updated; the row is added.
3. Add one bilingual M14.L2 preview test to `tests/e2e/smoke.spec.ts` after the M13.L2 test. The
   source-card count is 82; keep it. Done 2026-12-14: the test checks the level-1 heading in both
   languages, 18 example steps, 3 practice items, 3 source references, one `@ts-expect-error`, no
   `.warn-text`, no horizontal overflow, and the opened answer of practice 3. The preview browser
   passed the same checks. On 2026-12-15 the full 35-test suite passed here (35 passed, 1.7m) with
   the temporary Chromium library and font extraction.
4. Update the curriculum, concept registry, coverage, README, provenance, gates, requirements,
   OI-049 and counts. Run `report:counts` and the four checks. The docs are updated; counts run
   after the audit sets the row to `reviewed`.
5. Run the full browser suite. It becomes 35 tests: 16 smoke and 19 responsive. Do not weaken the
   M13.L2 or M14.L2 assertions to make it pass. Done 2026-12-15: all 35 passed (35 passed, 1.7m),
   including the M14.L2 preview test and the 82-card count. No assertion changed. CI installs the
   system libraries and runs all 35.
6. Run one separate-agent audit. Fix every material defect, set the row to `reviewed`, add the
   audit section, update G27.15, and rerun the four checks and the full suite. Done 2026-12-14: the
   audit fixed P1's curry order, the step boundaries, the unused import, the missing finite counts
   and the IC15 evidence. The row is reviewed; the full 35-test suite passed on 2026-12-15.

### Assessment and review

- Three objectives per lesson, and three practice items per lesson.
- One practice item per concept is the assessment: `C-UNIVERSAL-PROPERTIES` in M14.L1.P3 and
  `C-ISOMORPHISMS` in M14.L2.P3.
- No exercise is planned. The chapter route is locked, and the preview route cannot show the
  interactive editor, so the practice items carry the assessed work.
- Review both languages with separate agents, fix every material defect, then recheck. The
  reviewers are agents, not people, and share this conversation.
- Add the editorial rows with each lesson and set them to `reviewed` only after the reviews pass.
  Both M14 rows are reviewed after their audits.
- M14 supplies the general universal property and the isomorphism evidence for G27.06 and G27.13.
  Both gates are MET with M14.L2; the dimension algebra is M22.

### After both lessons

The tree has 72 sources, 10 licences, 94 references, 22 lessons, 34 editorial rows, 27 reviewed and
64 planned concepts, 32 modules without content, 46 document groups, 82 source cards and 35
browser tests (16 smoke and 19 responsive). The rows are 32 reviewed before the M14 reviews, 33
after the 14.1 audit and 34 after both audits. These counts are achieved on 2026-12-14; the last
row is set after the 14.2 audit.

Snapshot files stay at 72 and source snapshots at 61; Milewski records rise from 2 to 4; Microsoft
stays at 17. No new licence is added.

## 12. Work order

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
10. Plan M11. Planned 2026-12-13: section 8 gives two lessons, three new source records, one reused
    narrowing record, the concept-order correction and the preflight before lesson 11.1.
11. M11 pre-work. Done 2026-12-13: the `C-LITERAL-TAGS` and `C-COPRODUCTS` prerequisites are
    swapped, both lesson entries are in `curriculum.ts` with `authored: false`, and
    `SRC-TS-LITERAL-TYPES` and `SRC-TS-SATISFIES` are stored with their snapshots and hashes. No
    lesson text or coproduct record is added. `npm test`, `npm run typecheck` and `npm run build`
    pass. `npm run check:counts` reports the two records as unused and the counts block as stale
    until lesson 11.1 cites them.
12. M11 lesson 11.1. Written 2026-12-13: both languages, three practice items, the two cited
    TypeScript records, a compile-only fixture with five expected errors, seven tag tests and the
    updated curriculum, inventory, coverage and counts. A separate-agent audit ran; every material
    defect is fixed and the post-fix checks pass. Lesson 11.2 follows.
13. M11 lesson 11.2. Written 2026-12-13: both languages, three practice items, the coproduct,
    narrowing and literal-types records, the ten-step derivation, the `never` check and eight new
    runtime tests. A separate-agent audit ran; every material defect is fixed and the post-fix
    checks pass.
14. Plan M12. Planned 2026-12-13: section 9 gives two lessons, six new source records, the staged
    pre-work before lesson 12.1 and a bilingual M12.L2 browser test. No M12 lesson text or source
    record is added by this plan.
15. M12 pre-work. Done 2026-12-13: `M12.L1` and `M12.L2` are in `curriculum.ts`, and
    `SRC-CT4P-INITIAL`, `SRC-CT4P-TERMINAL`, `SRC-TS-NEVER` and `SRC-TS-NULL-UNDEFINED` are stored
    with their hashes. The TypeScript 2.0 page is the new snapshot; the category PDF is reused.
    `npm run validate:provenance`, `npm test`, `npm run typecheck` and `npm run build` pass. The
    scratch examples, lesson 12.1 and the four checks follow in item 16.
16. M12 lesson 12.1. Written 2026-12-13: both languages, three objectives, four sections, 15
    example steps, six tests, three practice items and the four cited records. The curriculum,
    concept registry, editorial row, coverage, README, provenance, gates, requirements, OI-049 and
    counts are updated. A separate-agent audit found and fixed the TypeScript assignability, void,
    test-count, absurd, terminal-isomorphism, syntax-evidence and byte-faithfulness defects. The
    four checks pass: typecheck 0; test 0 (450 core, 69 web); validate:content 0 (65 sources, 80
    references, 17 lessons, 29 reviewed rows); build 0. `check:bank` and `check:counts` pass. Lesson
    12.2 is next.

17. M12 lesson 12.2. Written 2026-12-13: both languages, three objectives, four sections, 14
    example steps, 11 tests, three practice items and the four cited records. The curriculum,
    concept registry, editorial row, coverage, README, provenance, gates, requirements, OI-049 and
    counts are updated. A separate-agent audit fixed the logPayment placeholder, duplicate imports,
    IC15/M13 evidence, classifier wording and review records. The four checks pass: typecheck 0;
    test 0 (450 core, 69 web); validate:content 0 (30 rows, 30 reviewed); build 0. `check:bank` and
    `check:counts` pass. The 33-test Playwright suite passed on 2026-12-13 (33 passed, 1.1m),
    including the M12.L2 preview test and the 77-card source count, with the temporary Chromium
    library extraction. M12 is complete; M13 is planned in section 10.

18. Plan M13. Planned 2026-12-13: section 10 gives two lessons, three new source records, the
    book source and the staged pre-work. No M13 lesson text, source record, curriculum entry or
    editorial row is added by this plan.
19. M13 pre-work. Done 2026-12-13: `M13.L1` and `M13.L2` are in `curriculum.ts`;
    `SRC-CTFP-EXPONENTIALS` and `SRC-TS-FUNCTION-TYPES` are stored with the new `ctfp.pdf`
    snapshot and the reused TypeScript snapshot. Provenance passed with the two records unused
    until lesson 13.1 cited them. The currying record stays staged for lesson 13.2.
20. M13 lesson 13.1. Written 2026-12-14: both languages, three objectives, four sections, 16
    example steps, six tests, three practice items and the two cited records. The curriculum,
    concept registry, coverage, README, provenance, gates, OI-049 and counts are updated. The
    scratch run used TypeScript 7.0.2 and Node.js 24.22.1: `tsc --noEmit` 0, `tsc` 0 and six tests
    pass; without the directive the wrong return is TS2322. The separate-agent audit corrected the
    CTFP citation from 9.3 to 9.1 (the stored PDF puts `eval` and the universal property in 9.1)
    and fixed the IC05 and IC15 evidence. The four checks pass: typecheck 0; test 0 (450 core, 69
    web); validate:content 0 (69 sources, 86 references, 19 lessons, 31 rows, 31 reviewed); build 0.
    `check:bank` passes. Lesson 13.2 is next.
21. M13 lesson 13.2. Written 2026-12-14: both languages, three objectives, four sections, 16
    example steps, six tests, three practice items and the two cited records. The curriculum,
    concept registry, coverage, README, provenance, gates, OI-049 and counts are updated. The
    scratch run used TypeScript 7.0.2 and Node.js 24.22.1: `tsc --noEmit` 0, `tsc` 0 and six tests
    pass; without the directive the salary line is TS2345. The bilingual M13.L2 preview test is in
    `tests/e2e/smoke.spec.ts`; the file defines 34 tests, and all 34 passed on 2026-12-14. The
    separate-agent audit fixed the IC05 wording and the two Spanish count mismatches. The four
    checks pass: typecheck 0; test 0 (450 core, 69 web); validate:content 0 (70 sources, 88
    references, 20 lessons, 32 rows, 32 reviewed); build 0. `check:bank` and `check:counts` pass.
    The 34-test browser suite passed on 2026-12-14 (34 passed, 1.6m), including the M13.L2 preview
    test and the 80-card source count. M13 is complete.
22. Plan M14. Planned 2026-12-14: section 11 gives two lessons, two new CTFP records, the
    bilingual M14.L2 preview test, the two editorial rows and the pre-work. No M14 lesson text,
    source record, curriculum entry or editorial row is added by this plan.
23. M14 pre-work. Done 2026-12-14: `M14.L1` and `M14.L2` are in `curriculum.ts` with `authored:
    false`; `SRC-CTFP-CCC` and `SRC-CTFP-EXPONENTIAL-ALGEBRA` are stored on the shared `ctfp.pdf`
    snapshot. Provenance passes with 72 sources and reports the two records unused until lessons
    14.1 and 14.2 cite them. Typecheck 0, test 0 (450 core, 69 web) and build 0 pass.
    `validate:content` stops at `check:counts`, which rejects the unused algebra record and the
    stale block; `report:counts` writes nothing until 14.2 cites that record. After 14.1, the block
    stays stale and `validate:content` remains red. This is the expected state through 14.1, and
    no check is weakened.
24. M14 lesson 14.1. Written 2026-12-14: both languages, three objectives, four sections, 14
    example steps, six tests, three practice items and the three cited records. The curriculum,
    concept registry, coverage, README, provenance, gates, requirements, OI-049 and editorial row
    are updated. The scratch used TypeScript 7.0.2 and Node.js 24.22.1: `tsc --noEmit` 0, `tsc` 0
    and six tests pass; without the directive the salary line is TS2345. Typecheck, test, build
    and `check:bank` pass. `validate:content` and `check:counts` stay red on the unused algebra
    record and the stale block; `report:counts` writes nothing until 14.2. The separate-agent audit
    fixed the cumulative `curry` import, renamed the second test and added the M13 link. The
    editorial row is reviewed. Typecheck, test, build and `check:editorial` pass; the count checks
    stay red on the unused algebra record and the stale block.
25. M14 lesson 14.2. Written 2026-12-14: both languages, three objectives, four sections, 18
    example steps, eight tests, three practice items and the three cited records. The scratch used
    TypeScript 7.0.2 and Node.js 24.22.1: `tsc --noEmit` 0, `tsc` 0 and 14 cumulative tests pass;
    without the directive the converter line is TS2322. The preview browser checked both languages:
    18 steps, 3 practice items, 3 source references, one expected error, no warning and no
    overflow. On 2026-12-15 all 35 browser tests passed here (35 passed, 1.7m), including the M14.L2
    preview and 82 cards; no assertion changed. The audit fixed P1's curry order, the step boundaries,
    the unused import, the missing finite counts and the IC15 evidence; the row is reviewed. Counts are
    72 sources, 94 references, 22 lessons, 34 rows (34 reviewed), 27 reviewed and 64 planned
    concepts, 32 modules without content, 82 source cards and 35 browser tests.

26. M15 lessons 15.1 and 15.2. Written 2026-12-20: both languages, three objectives, four sections, 16 and
    22 example steps, six and seven tests, three practice items each, and six references (two new
    source records for Type Compatibility and Type Inference, plus the existing Object Types,
    Narrowing, Literal Types and satisfies records). A separate-agent review fixed the excess
    property argument rule, source attribution, function bivariance wording, step comments, IC
    evidence and Spanish phrasing; the missing Literal Types and satisfies citations were added and
    the indexed-access and unknown syntax was removed. The scratch used TypeScript 7.0.2 and
    Node.js 24.22.1. The lesson step bytes were rebuilt into the scratch files: `tsc --noEmit` 0,
    `tsc` 0, 13 cumulative tests pass (6 structural, 7 new); without the directives, 15.1 gives
    TS2353, TS2741 and TS2322 once each, and 15.2 gives TS2322 twice and TS2345 once. The preview
    browser and full browser suite were not rerun; the smoke source-card expectation now reads 84
    cards and the dashboard scenario now checks M15.L1 and the fallback to M01.L2. Counts are 74 sources, 100 references, 24 lessons, 36 rows (36 reviewed), 29 reviewed
    and 62 planned concepts, 31 modules without content, 48 document groups and 84 source cards derived from the manifest; the browser suite was not rerun.

27. M16 lessons 16.1 and 16.2. Written 2026-12-20: both languages, three objectives, four sections,
    20 example steps each, six tests each, three practice items each, and five references (five new records on three snapshot pages: Union Types and Interfaces/Type Aliases share the fresh Everyday Types snapshot;
    Intersection types uses the TypeScript 1.6 notes; Merging Interfaces uses the Declaration
    Merging page). A separate-agent review fixed the IC15 evidence, a dangling example, the
    error-message overclaim, erasure wording not covered by the snapshots, an IC15 section link,
    the boolean claim and Spanish practice wording. The scratch used TypeScript 7.0.2 and Node.js
    24.22.1. The lesson step bytes were rebuilt cumulatively with M15: `tsc --noEmit` 0, `tsc` 0,
    25 cumulative tests pass (6+7 M15, 6+6 M16). Without the directives, 16.1 gives TS2339 once and
    TS2322 twice; 16.2 gives TS2300 twice, TS2741 twice and TS2717 once. The counts are 79
    sources, 105 references, 26 lessons, 38 rows (38 reviewed), 31 reviewed and 60 planned
    concepts, 30 modules without content, 50 document groups and 89 source cards derived from the
    manifest; the preview browser and full browser suite were not rerun, and the smoke source-card
    expectation now reads 89 cards. `concepts.json` keeps its compact formatting so only the two
    M16 entries change.

28. M05 to M07 and M17 to M43. Written 2026-12-20: all 30 module pairs add 60 lessons (86 total)
    in both languages with three objectives, four sections, three practice items and six tests per
    lesson. The new sources are 165 records (244 total) from the existing publishers and ten
    licences; total references are 316. All 60 lessons have reviewed editorial rows and passing
    separate-agent reviews; the 60 concepts are reviewed (91 reviewed, 0 planned) with practice
    P3 items. Each module lab was rebuilt from the lesson step bytes on the M15+M16 baseline:
    `tsc --noEmit` 0, `tsc` 0, L1 6 tests and L2 12 cumulative tests, and the negative
    diagnostics match the recorded expectations. Counts are 244 sources, 10 licences, 316
    references, 86 lessons, 98 rows (98 reviewed), 91 reviewed and 0 planned concepts, 0 modules
    without content, 109 document groups and 254 source cards derived from the manifest. The
    preview browser and browser suite were not rerun; the smoke source-card expectation changed
    from 89 to 254. M08.L2 still has no content, and only M13 and M14 have reviewed assessments.

29. M08 lesson 08.2. Written 2026-12-20: the last missing lesson, in both languages with three
    objectives, four sections, 19 example steps, three practice items and six references to
    existing records (including SRC-CTFP-KLEISLI-MONAD-M26 section 20.1, SRC-NODE-TEST and
    SRC-NODE-ASSERT); the manifest keeps 244 sources, 10 licences, 109 document groups and 254
    source cards. The lab adds src/composition-laws.ts, compile-only checks in src/type-checks.ts
    and test/composition.test.js (6 lesson 8.1 checks) plus test/composition-laws.test.js (6 law
    checks). On the M15+M16 baseline with TypeScript 7.0.2 and Node.js 24.22.1: tsc --noEmit 0,
    tsc 0, 12 tests pass; without the directives the delta is TS2322 once and TS2345 once. A
    separate-agent review found seven material defects (identity test labels, P3 NaN claim, P2
    diagnostic wording, IC08/IC15 evidence, source support and note 5); all were fixed and the
    re-review passed semantic, prose and parity. A dev-only lesson harness renders LessonBody in
    Chromium: the 61 new lessons pass in English and Spanish (structure, practice, sources, no
    warnings, no overflow), the 254-card Sources panel passes in both languages, and the locked
    M08.L1 and M08.L2 previews pass. Counts are 244 sources, 10 licences, 322 references, 87
    lessons, 99 rows (99 reviewed), 91 reviewed and 0 planned concepts, 0 modules without content,
    109 document groups and 254 source cards; the file defines 64 browser tests (31 smoke); the full 64-test suite passed in Firefox
    (64 passed, 34.8m, exit 0) and Chromium (64 passed, 49.4m, exit 0) on 2026-12-20, and after
    timeout-only edits in tests/e2e/smoke.spec.ts (no assertion changed) in Chromium (64 passed,
    39.2m, exit 0) and WebKit (64 passed, 50.6m, exit 0) on 2026-12-21. Only M13
    and M14 have reviewed assessments.

## 13. Done when

A module is done for this block when:

- every claim in a lesson resolves to a stored record and one of its locators;
- both languages are present and the code bytes match;
- every command and JSON or TypeScript check has a recorded result, or the lesson names the check
  it could not run;
- every lesson has an editorial row and a passed separate-agent review;
- the four checks pass;
- `docs/ACCEPTANCE-GATES.md`, `docs/REQUIREMENTS.md` and `docs/OPEN-ITEMS.md` carry the evidence.

A green build alone is not done. It proves the schema, not the teaching.

## 14. Limits

- No human editor has reviewed the lessons. The record says so.
- No browser compiler exists (OI-035), so TypeScript checks run on Node, not in the page.
- The npm documentation is at 11.21.3; the environment pins 11.19.1.
- A source record with no lesson reference is not content. Every M02 record now has a lesson
  reference.
- M09, M10 and M11 are written. Each module has two lessons in both languages with three
  practice items each and cited records; all six editorial rows are reviewed. M12 lessons 12.1
  and 12.2 are written; 12.2 is reviewed. M13 lessons 13.1 and 13.2 are written; both rows are
  reviewed. M14 lessons 14.1 and 14.2 are written; both rows are reviewed. The algebra record is
  cited. M05 to M07, M08.L2 and M17 to M43 are written drafts with reviewed rows, so every module
  has both lessons. The file defines 64 browser tests (31 smoke); the full 64-test suite passed in Firefox
  (64 passed, 34.8m, exit 0) and Chromium (64 passed, 49.4m, exit 0) on 2026-12-20, and after
  timeout-only edits in tests/e2e/smoke.spec.ts (no assertion changed) in Chromium (64 passed,
  39.2m, exit 0) and WebKit (64 passed, 50.6m, exit 0) on 2026-12-21, covering the 61 new lessons
  and the 254-card Sources panel. The chapter route unlocks modules in prerequisite order; only
  M13 and M14 have reviewed assessments, so course completion remains unreachable.
