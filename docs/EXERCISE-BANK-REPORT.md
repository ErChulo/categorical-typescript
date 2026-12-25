# Exercise bank report

Generated: 2026-12-25. Source: `apps/web/src/content/exercise-bank.json` and
`packages/course-core/src/exerciseBank.ts`. This report counts verified items toward targets. It does not
count targets, examples, hints or variants as items.

## Totals

| Measure | Target | Actual | Met |
|---|---:|---:|---|
| Verified exercises (counted) | 1025 | 217 | no |
| Pure mechanics | 580 | 101 | no |
| Mathematical, categorical, applied | 445 | 116 | no |
| Draft or blocked items (not counted) | — | 0 | — |
| All authored items | — | 217 | — |

Only verified items count toward G29. A draft or blocked item cannot close a gap or meet a floor.

## Secondary group minima

| Code | Coverage | Minimum | Actual | Gap |
|---|---|---:|---:|---:|
| TS01 | Variables, constants, primitive types, inference | 25 | 0 | 25 |
| TS02 | Operators, expressions, precedence and evaluation | 25 | 1 | 24 |
| TS03 | Control flow and iteration | 25 | 4 | 21 |
| TS04 | Functions, parameters, overloads and return types | 40 | 4 | 36 |
| TS05 | Objects, arrays, tuples, destructuring and spread | 40 | 4 | 36 |
| TS06 | Literal, union and intersection types | 30 | 4 | 26 |
| TS07 | Type aliases and interfaces | 25 | 3 | 22 |
| TS08 | Nullability, optional properties and special types | 30 | 7 | 23 |
| TS09 | Narrowing, guards and exhaustive handling | 30 | 10 | 20 |
| TS10 | Generics, constraints and inference | 40 | 6 | 34 |
| TS11 | Structural typing, assignability and variance | 25 | 5 | 20 |
| TS12 | Higher-order functions and closures | 30 | 3 | 27 |
| TS13 | Mapped and conditional types, infer, keyof | 35 | 10 | 25 |
| TS14 | Utility types and their semantics | 25 | 4 | 21 |
| TS15 | Classes and object-oriented features | 25 | 2 | 23 |
| TS16 | Modules, namespaces and imports | 20 | 3 | 17 |
| TS17 | Promises and asynchronous programming | 30 | 4 | 26 |
| TS18 | Error handling and exception semantics | 20 | 6 | 14 |
| TS19 | Compiler configuration and diagnostics | 25 | 10 | 15 |
| TS20 | Testing, debugging and refactoring | 35 | 11 | 24 |
| MA01 | Dimensional and semantic reasoning | 60 | 2 | 58 |
| MA02 | Type algebra, set theory and logical reasoning | 80 | 34 | 46 |
| MA03 | Mathematical models into TypeScript | 80 | 22 | 58 |
| MA04 | Categorical equations, laws and diagrams | 60 | 33 | 27 |
| MA05 | Lifting and computational contexts | 60 | 25 | 35 |
| MA06 | Complete engineering problems, S01–S08 | 70 | 0 | 70 |
| MA07 | Requirement changes, S01–S08 | 35 | 0 | 35 |

## Domain minima

| Domain | MA06 target | MA06 actual | MA07 target | MA07 actual |
|---|---:|---:|---:|---:|
| pensions | 10 | 0 | 5 | 0 |
| insurance | 10 | 0 | 5 | 0 |
| finance | 10 | 0 | 5 | 0 |
| accounting | 10 | 0 | 5 | 0 |
| statistics | 10 | 0 | 5 | 0 |
| databases | 10 | 0 | 5 | 0 |
| physics | 10 | 0 | 5 | 0 |

## Difficulty distribution

| Level | Actual |
|---|---:|
| L1 | 0 |
| L2 | 48 |
| L3 | 140 |
| L4 | 29 |
| L5 | 0 |
| L6 | 0 |

Percentages use verified items only. Each level needs at least 5% of the bank. At least 40% must be
L3–L6. The mathematical and applied bank needs at least 25% at L5–L6. An empty bank fails the level
floor. Current result: level floor not met; applied L5–L6 not met.

## Gaps

- TS01: 25 more
- TS02: 24 more
- TS03: 21 more
- TS04: 36 more
- TS05: 36 more
- TS06: 26 more
- TS07: 22 more
- TS08: 23 more
- TS09: 20 more
- TS10: 34 more
- TS11: 20 more
- TS12: 27 more
- TS13: 25 more
- TS14: 21 more
- TS15: 23 more
- TS16: 17 more
- TS17: 26 more
- TS18: 14 more
- TS19: 15 more
- TS20: 24 more
- MA01: 58 more
- MA02: 46 more
- MA03: 58 more
- MA04: 27 more
- MA05: 35 more
- MA06: 70 more
- MA07: 35 more

- pensions MA06: 10 more
- pensions MA07: 5 more
- insurance MA06: 10 more
- insurance MA07: 5 more
- finance MA06: 10 more
- finance MA07: 5 more
- accounting MA06: 10 more
- accounting MA07: 5 more
- statistics MA06: 10 more
- statistics MA07: 5 more
- databases MA06: 10 more
- databases MA07: 5 more
- physics MA06: 10 more
- physics MA07: 5 more

## Limits

- The report proves metadata and counts. It does not prove instructional quality.
- It does not verify reference solutions or fixtures.
- It does not replace the manual audit, duplicate adjudication or source review.
- A duplicate prompt is reported from normalised English text only. Code duplicates and
  near-duplicates need the manual register.
