# Curriculum coverage crosswalk

Baseline: SPEC-v1 §4 (85 modules). Delivered: every course module in eight phases plus 12 capstones.
Status column: `authored` (content written), `planned` (lesson split and sources fixed, but no lesson file exists), `stub` (listed, no content).

## 1. Baseline to delivered module

| # | Baseline topic | Module | Phase |
|---|---|---|---|
| 01 | Terminal, Bash and PowerShell | M01 | A |
| 02 | Node.js, npm, npx, dependencies, lockfiles | M02 | A |
| 03 | package.json, scripts, project structure | M02 | A |
| 04 | tsconfig.json and compiler options | M03 | A |
| 05 | Compilation, transpilation, execution, source maps | M03 | A |
| 06 | ES modules, CommonJS, interoperability | M03 | A |
| 07 | Debugging, testing, Git, diagnostics | M04 | A |
| 08 | Sets, objects, primitive types, values vs types | M06 | B |
| 09 | Morphisms and typed functions | M07 | C |
| 10 | Identity and composition | M08 | C |
| 11 | Category axioms and algebraic laws | M08 | C |
| 12 | Propositional logic and Boolean expressions | M09 | C |
| 13 | Predicate logic, quantifiers, type guards | M09 | C |
| 14 | Products, records, arrays, tuples | M10 | D |
| 15 | Coproducts and discriminated unions | M11 | D |
| 16 | Initial and terminal objects, never and unit | M12 | D |
| 17 | Exponential objects, higher-order functions, currying | M13 | D |
| 18 | Cartesian closed categories, evaluation, universal properties | M14 | D |
| 19 | Isomorphisms and equivalent representations | M14 | D |
| 20 | Structural type system and assignability | M15 | E |
| 21 | Type inference and contextual typing | M15 | E |
| 22 | Narrowing and control-flow analysis | M15 | E |
| 23 | Literal types, const assertions, satisfies | M11 | D |
| 24 | Union and intersection types | M16 | E |
| 25 | Interfaces, type aliases, declaration merging | M16 | E |
| 26 | Generics, constraints, defaults, inference | M17 | E |
| 27 | Variance, function assignability, soundness limits | M18 | E |
| 28 | keyof, typeof and indexed access | M19 | E |
| 29 | Mapped types, modifiers, key remapping | M19 | E |
| 30 | Conditional types | M20 | E |
| 31 | Distributive conditional types and suppression | M20 | E |
| 32 | infer and type extraction | M20 | E |
| 33 | Template literal types | M20 | E |
| 34 | Recursive types and instantiation limits | M21 | E |
| 35 | Utility types and custom equivalents | M21 | E |
| 36 | Branded and phantom types | M21 | E |
| 37 | Type-level programming and type assertions | M21 | E |
| 38 | Higher-kinded type emulation | M21 | E |
| 39 | Advanced type transformations and compiler limits | M21 | E |
| 40 | Semigroups | M22 | F |
| 41 | Monoids | M22 | F |
| 42 | Functors and functor laws | M23 | F |
| 43 | Bifunctors | M23 | F |
| 44 | Contravariant functors | M23 | F |
| 45 | Natural transformations | M24 | F |
| 46 | Applicative functors and independent validation | M25 | F |
| 47 | Monads and dependent computation | M26 | F |
| 48 | Kleisli categories and composition | M26 | F |
| 49 | Comonads | M27 | F |
| 50 | Traversable structures | M28 | F |
| 51 | Foldable structures | M28 | F |
| 52 | F-algebras | M29 | F |
| 53 | Coalgebras | M29 | F |
| 54 | Recursion schemes (cata, ana) | M29 | F |
| 55 | Adjunctions | M30 | F |
| 56 | Yoneda lemma and representation examples | M30 | F |
| 57 | Profunctors | M30 | F |
| 58 | Optics: lenses, prisms, traversals, laws | M31 | F |
| 59 | Monad transformers and interacting effects | M32 | F |
| 60 | Controlled natural language | M33 | G |
| 61 | Semantic annotation | M33 | G |
| 62 | Formal specification | M34 | G |
| 63 | Commutative diagrams | M34 | G |
| 64 | Universal properties | M34 | G |
| 65 | Limits and colimits | M35 | G |
| 66 | Pullbacks and pushouts | M35 | G |
| 67 | Equalizers and coequalizers | M35 | G |
| 68 | Domain invariants | M36 | G |
| 69 | Algebraic domain modeling | M36 | G |
| 70 | State machines and transitions | M36 | G |
| 71 | Requirements traceability | M37 | G |
| 72 | Specification-to-code transformations | M37 | G |
| 73 | Functional error handling (Option, Result, Either) | M38 | H |
| 74 | Async, Promise, cancellation, concurrency | M39 | H |
| 75 | Functional dependency injection | M40 | H |
| 76 | Immutability and persistent data structures | M40 | H |
| 77 | Runtime schema validation at boundaries | M40 | H |
| 78 | Property-based testing | M41 | H |
| 79 | Algebraic law verification | M41 | H |
| 80 | Object-oriented TypeScript and interoperability | M42 | H |
| 81 | Functional software architecture, prototyping | M42 | H |
| 82 | Functional libraries (fp-ts, Effect) | M43 | H |
| 83 | Performance and computational complexity | M43 | H |
| 84 | Bundling, declaration generation, packaging | M43 | H |
| 85 | Complete software engineering projects | C01-C06, D01-D06 | I |

All 85 baseline IDs are assigned. None are dropped.

## 2. Delivered modules

| Module | Title | Phase | Baseline | Status |
|---|---|---|---|---|
| M01 | Shell and files | A | 01 | authored (lessons 1.1 and 1.2) |
| M02 | Node and reproducible installs | A | 02, 03 | authored (lessons 2.1 and 2.2) |
| M03 | The compiler | A | 04, 05, 06 | authored (lessons 3.1 to 3.3) |
| M04 | Diagnostics, tests, Git | A | 07 | authored (lessons 4.1 and 4.2) |
| M05 | JavaScript runtime semantics | B | additions | stub |
| M06 | Values, types, sets | C | 08 | stub |
| M07 | Morphisms | C | 09 | stub |
| M08 | Identity and composition | C | 10, 11 | authored (lesson 8.1) |
| M09 | Logic and predicates | C | 12, 13 | authored (lessons 9.1 and 9.2) |
| M10 | Products | D | 14 | authored (lessons 10.1 and 10.2) |
| M11 | Sums | D | 15, 23 | authored (lessons 11.1 and 11.2) |
| M12 | Initial and terminal objects | D | 16 | authored (lessons 12.1 and 12.2) |
| M13 | Exponential objects | D | 17 | authored (lessons 13.1 and 13.2) |
| M14 | Universal properties and isomorphisms | D | 18, 19 | authored (lesson 14.1; 14.2 planned) |
| M15 | Structural typing, inference, narrowing | E | 20, 21, 22 | stub |
| M16 | Unions, intersections, interfaces | E | 24, 25 | stub |
| M17 | Generics | E | 26 | stub |
| M18 | Variance | E | 27 | stub |
| M19 | Keys and mapped types | E | 28, 29 | stub |
| M20 | Conditional types | E | 30-33 | stub |
| M21 | Recursive, utility, branded, HKT | E | 34-39 | stub |
| M22 | Semigroups and monoids | F | 40, 41 | stub |
| M23 | Functors | F | 42, 43, 44 | stub |
| M24 | Natural transformations | F | 45 | stub |
| M25 | Applicative | F | 46 | stub |
| M26 | Monads and Kleisli | F | 47, 48 | stub |
| M27 | Comonads | F | 49 | stub |
| M28 | Foldable and Traversable | F | 50, 51 | stub |
| M29 | Recursion schemes | F | 52, 53, 54 | stub |
| M30 | Adjunctions, Yoneda, profunctors | F | 55, 56, 57 | stub |
| M31 | Optics | F | 58 | stub |
| M32 | Monad transformers | F | 59 | stub |
| M33 | Controlled language and annotation | G | 60, 61 | stub |
| M34 | Formal specification and diagrams | G | 62, 63, 64 | stub |
| M35 | Limits, colimits, pullbacks | G | 65, 66, 67 | stub |
| M36 | Invariants, algebraic modeling, state machines | G | 68, 69, 70 | stub |
| M37 | Traceability and spec-to-code | G | 71, 72 | stub |
| M38 | Functional error handling | H | 73 | stub |
| M39 | Async and concurrency | H | 74 | stub |
| M40 | DI, immutability, validation | H | 75, 76, 77 | stub |
| M41 | Property tests and law verification | H | 78, 79 | stub |
| M42 | OO interop and architecture | H | 80, 81 | stub |
| M43 | Libraries, performance, packaging | H | 82, 83, 84 | stub |

## 3. Coverage additions (spec §4, second table)

| Addition | Taught in | Status |
|---|---|---|
| Variables, scopes, operators, equality, control flow, loops | M05 | stub |
| Destructuring, spread, closures, rest and default parameters | M05 | stub |
| Iterators and generators, collections | M05 | stub |
| Dates, JSON, regex, numeric behaviour | M05 | stub |
| Arrays and objects, references and copying | M05, M10 | M05 stub; M10 lesson 10.1 contrasts arrays with tuples; references and copying are not taught |
| any, unknown, void, null, undefined, never | M06, M12 | M06 stub; M12 lessons 12.1 and 12.2 cover never, undefined, null and void |
| Optional properties, readonly, tuples, variadic tuples | M10 | Optional properties and readonly in 10.2; tuples in 10.1; variadic tuples are not taught |
| Classes, access modifiers, abstract classes, static members | M42 | stub |
| Decorators and version-dependent semantics | M42 | stub |
| Namespaces, ambient declarations, declaration files | M42, M43 | stub |
| Module augmentation, type-only imports, module resolution | M03, M16 | stub |
| Assertions, non-null assertions, assertion functions | M15 | stub |
| JSX and TSX | M42 | stub |
| DOM and browser APIs, events, storage | M40 | stub |
| Node filesystem, path and process APIs | M02 | stub |
| Asynchronous I/O | M39 | stub |
| CSV and JSON exchange | M40 | stub |
| Database access concepts | M35 | stub |
| Linting, security, error boundaries | M42 | stub |
| Compiler-specific and legacy features, with warnings | M18, M21, M43 | stub |

## 4. Reorder decisions

The baseline is a coverage list, not a teaching order. These moves are deliberate; each keeps the
rule that an assessed task uses only taught concepts.

1. JavaScript runtime semantics (additions) run before baseline 08. No later concept works without
   closures, equality and numeric behaviour.
2. Baseline 23 (literal types) runs inside M11, before coproduct code. A discriminated union needs a
   literal tag first.
3. Baseline 09 and 10 run before 11. Category axioms are assessed after the learner can write and
   compose functions.
4. Testing tools arrive in M04 (baseline 07). Law exercises from M08 onward use them. The theory of
   property-based testing is baseline 78, in M41.
5. Baseline 73 deepens error handling in M38. Option and Either are introduced earlier as concrete
   instances in M26, so capstone code is not blocked.
6. Baseline 38 (HKT emulation) runs after 26 (generics), in M21.
7. Baseline 66 (pullbacks) runs with SQL joins in M35, because the specification requires the
   difference to be explicit.
8. Baseline 19 merges with 18 in M14. Both are "two representations, one structure" arguments.

## 5. Not yet done

- Prose-level concept audit per lesson (spec §2, gate G04). Requires editorial review.
- Reference matrix to official TypeScript, Node and category-theory sources with dates (§4).
- Exercise banks, rubrics, retry variants.

## 6. Visual techniques (AMD-004, G24.02)

The 15 visual techniques of AMD-004 §3, in prerequisite order, with the module that teaches each
one. `Lesson` is the lesson that introduces it, `Status` follows section 2: `authored` or `stub`.
Every exercise and test cell is empty, so G24.02 is not met: the matrix is a plan, not evidence.

| # | Visual technique | Computational correspondence | Module | Lesson | Exercise | Test | Status |
|---|---|---|---|---|---|---|---|
| 1 | Directed graphs and typed arrows | Dependencies, inputs, outputs, function signatures | M01 informal, M07 typed arrows | 1.1 (rewrite), M07 | none | none | 1.1 authored without a diagram; M07 stub |
| 2 | Paths, identity and composition diagrams | Pipelines, identity functions, associativity | M08 | M08 | none | none | stub |
| 3 | Predicate trees, decision diagrams, tables | Boolean expressions, guards, branching, exhaustive cases | M09 | M09 | none | none | 9.1 and 9.2 authored without a visual |
| 4 | Product and projection diagrams | Records, tuples, projections, pairing | M10 | M10 | none | none | 10.1 and 10.2 authored without a diagram |
| 5 | Coproduct and injection diagrams | Discriminated unions, injections, exhaustive elimination | M11 | M11 | none | none | 11.1 and 11.2 authored without a diagram |
| 6 | Commutative diagrams | Equality of parallel composites, reconciliation | M08 informal, M34 formal | M08, M34 | none | none | stub |
| 7 | Wire and string diagrams | Sequential and parallel composition, typed ports | M08 informal, M14 typed ports | M08, M14 | none | none | stub |
| 8 | Entity-relationship diagrams | Entities, keys, cardinality, relational schemas | M35 | M35 | none | none | stub |
| 9 | Pullback diagrams | Compatible pairs; joins with an explicit model | M35 | M35 | none | none | stub |
| 10 | State-transition diagrams | Discriminated states, events, guarded transitions | M36 | M36 | none | none | stub |
| 11 | Functorial diagrams | Generic mappings and preservation laws | M23 | M23 | none | none | stub |
| 12 | Monoidal string diagrams | Tensor, unit, associators, parallel composition, coherence | no module yet | none | none | none | gap: needs a monoidal section, candidate M22 |
| 13 | Kleisli diagrams | Composition of effectful functions for a monad | M26 | M26 | none | none | stub |
| 14 | Natural transformation diagrams | Components and naturality squares | M24 | M24 | none | none | stub |
| 15 | Adjunction diagrams | Hom-set correspondence, unit, counit, triangle identities | M30 | M30 | none | none | stub |

What the table shows:

- 14 of 15 techniques have a module home. Monoidal string diagrams have none, because no delivered
  module teaches a monoidal category; M22 (semigroups and monoids) is the nearest candidate.
- Technique 1 starts in module 01. The rewrite of lesson 1.1 introduces informal graphs and
  input/output boxes, so visual work does not wait for module 07 (D02 of AMD-004).
- No technique has an exercise or a test. Every row stays empty until the content exists.
- Row order is a dependency guide, not a new module numbering; the module numbering of section 2
  stands.

## 8. Optional Excel track (AMD-011)

This track is not part of the core curriculum. It adds no module to the core total, no item to the
AMD-009 bank and no unlocking condition. It ships one draft slice in this revision.

| Module | Subject | Practice target | Status |
|---|---|---:|---|
| XL01 | Excel calculation model | 8 | planned |
| XL02 | LET and bindings | 8 | planned |
| XL03 | LAMBDA and named functions | 12 | planned |
| XL04 | Composition and evaluation order | 12 | written slice |
| XL05 | Dynamic arrays, MAP and FILTER | 14 | planned |
| XL06 | REDUCE, SCAN and indexed shapes | 12 | planned |
| XL07 | Product types and table contracts | 10 | planned |
| XL08 | Coproducts, Option and Result | 12 | planned |
| XL09 | Exponential types and currying | 8 | planned |
| XL10 | Recursion and calculation limits | 8 | planned |
| XL11 | Office Scripts: kernels and adapters | 10 | planned |
| XL12 | VBA: typed functions and adapters | 10 | planned |
| XL13 | TypeScript subset to IR | 10 | planned |
| XL14 | Equivalence, dates and rounding | 10 | planned |
| XL15 | Actuarial workbook projects | 6 | planned |
| | **Total** | **150** | |

The XL04 slice translates `f(x) = 2x` and `g(y) = y + 10` to a modern formula, a legacy formula,
an Office Script and a VBA function. It has four hand-written expected cases. The artifact is
candidate text: no Excel, Office Scripts or VBA runtime has run it (G31.09 to G31.12 are blocked).
