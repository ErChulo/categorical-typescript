const e=`# C02 — Larkspur actuarial equivalence library (fictional)

Status: agent-written and agent-reviewed brief. No human expert reviewed it.

## Fictional-domain notice

All basis names, weights, streams, numbers, dates and rules in this brief are synthetic. The
rules are **fictional course rules for Categorical TypeScript C02**, written on 2026-12-18.
They are not legal, tax, actuarial, mortality, discount, interest or plan-administration
rules. No real plan, table, statute, regulation or participant record is described or cited.
The weights are not survival probabilities, discount factors or present-value factors.

## Project brief

### Title

C02 — Larkspur actuarial equivalence library (fictional)

### Situation

The fictional Larkspur plan office compares four-year payment schedules in spreadsheets.
Each spreadsheet hides its own weights, so two schedules can appear equal in one sheet and
different in another. The office needs one small TypeScript library where the weights are
explicit data, values are exact integers, and equivalence always names the basis it uses.
The library also needs safe conversions between equivalent representations of rules and
options, so callers do not repeat tag checks or pair code.

You build a pure library. It imports no React, storage, browser API, network or clock, and it
uses no randomness. The app workspace keeps your source and notes only; you run TypeScript in
your own terminal or editor. C01 is the prerequisite capstone: C02 uses its readonly-record,
literal-union and exhaustive-match habits but stays a separate library.

### Scope

In scope:

- Two synthetic bases, exact integer stream values and basis-relative equivalence.
- An equivalence-relation check and deterministic partition into equivalence classes.
- Payment options as a tagged sum, exhaustive matching and option equivalence.
- Generic currying, sum-handler and paired-projection conversions with their round trips.
- Finite function counts, class counts and a table of the results that you derive.
- Type check, deterministic tests and written verification evidence.

Out of scope:

- Real actuarial equivalence, mortality or survival tables, discounting, interest, present
  values, commutation functions, benefit accrual, early-reduction factors, cost-of-living
  adjustments, survivors, taxes, payment dates or money.
- Fractional weights or payments, rounding and floating-point arithmetic. All inputs in C02
  are trusted integers in the stated bounded domain.
- Parsing or validating untrusted streams, basis data or participant records. That is C03.
- Benefit classification and weighting. That is C04.
- Persistence, React, storage, browser APIs, network calls, randomness and reading the clock.
- Compiling or running learner code in the browser (ADR 0014).

### Bases and streams

\`FourNumbers\` is \`readonly [number, number, number, number]\`.

\`BasisName\` is \`'basis-a' | 'basis-b'\`. \`Basis\` has a readonly \`name: BasisName\` and a readonly
\`weights: FourNumbers\`. \`Stream\` has a readonly \`payments: FourNumbers\`.

The two fictional bases are:

| Constant | \`name\` | \`weights\` | Weight sum |
|---|---|---|---|
| \`BASIS_A\` | \`'basis-a'\` | \`[4, 3, 2, 1]\` | 10 |
| \`BASIS_B\` | \`'basis-b'\` | \`[1, 2, 3, 4]\` | 10 |

For a stream with payments \`[p0, p1, p2, p3]\`, \`valueUnits(basis, stream)\` returns the exact
integer:

\`\`\`
p0 * w0 + p1 * w1 + p2 * w2 + p3 * w3
\`\`\`

where \`w0\` to \`w3\` are the four weights of the supplied basis. There is no division, no
rounding and no floating-point operation. The trusted domain for every payment is an
integer from 0 to 1000 inclusive. The trusted domain for every weight is an integer from 1
to 10 inclusive. The basis constants satisfy both domains, and each basis sums to 10, so a
level stream with four equal payments of \`u\` units has value \`10 * u\` under either basis.

\`equivalent(basis, first, second)\` returns \`true\` when the two streams have the same
\`valueUnits\` under that basis. Equivalence is relative to the basis: a pair can be equivalent
under one basis and not under the other. Equivalence under a fixed basis is reflexive,
symmetric and transitive because it is equality of integers. It is not a claim about any
real actuarial standard, and it is not equivalence independent of the chosen basis.

Example streams used in the project:

- \`S = { payments: [100, 200, 300, 400] }\`
- \`R = { payments: [400, 300, 200, 100] }\`
- \`Z = { payments: [200, 0, 0, 200] }\`

Compute values with both bases rather than assuming a single absolute ordering. A level
option with four equal payments is equivalent to a schedule under a basis only when
\`10 * annualUnits\` equals that schedule's value under the same basis.

### Payment options, exhaustive matching and classes

\`PaymentOption\` is the tagged sum:

\`\`\`ts
export type PaymentOption =
  | { readonly tag: 'level'; readonly annualUnits: number }
  | { readonly tag: 'schedule'; readonly stream: Stream };
\`\`\`

\`annualUnits\` is trusted as an integer from 0 to 1000 inclusive. \`optionStream\` returns
\`{ payments: [annualUnits, annualUnits, annualUnits, annualUnits] }\` for a \`level\` option and
returns the carried stream for a \`schedule\` option. \`valueOption(basis, option)\` returns
\`valueUnits(basis, optionStream(option))\`. \`equivalentOption(basis, first, second)\` compares
\`valueOption\` under the same basis.

\`matchOption<A>(option, cases)\` takes a readonly handler object:

\`\`\`ts
export function matchOption<A>(
  option: PaymentOption,
  cases: {
    readonly level: (annualUnits: number) => A;
    readonly schedule: (stream: Stream) => A;
  },
): A;
\`\`\`

Implement it with a \`switch\` over both tags, pass the payload to the matching handler, and
use a default branch \`assertNever(value: never): never\`. A missing handler or a new unchecked
tag must fail to compile. Do not use an unchecked cast or a silent fallback.

\`equivalenceClasses(basis, streams)\` accepts a readonly list of streams and groups the input
entries by equal \`valueUnits\` under \`basis\`. Return the groups sorted by ascending value key;
inside each group keep the input order, including duplicate entries. An empty input returns
an empty list. Do not mutate the input or any stream. Each returned group contains only
pairwise equivalent streams under \`basis\`, and two streams from different groups are not
equivalent.

Equivalence classes partition a finite universe; they are not the same as the individual
streams. In the finite universe \`U\` of all 81 streams whose four payments are each 0, 100 or
200, each class contains exactly the streams with one value under the selected basis. Count
distinct values to count classes, and count the streams that produce the target value to get
one class size. Do this for both bases, and compare the results. The checks ask for the
number of classes under \`BASIS_A\` and the size of the class of \`Z = [200, 0, 0, 200]\` under
\`BASIS_A\`.

### Currying and the exponential view

\`valueUnits\` is a two-argument map \`Basis × Stream → number\`. Currying turns it into
\`Basis → (Stream → number)\`, a rule configured once for one basis and reused for many
streams.

Required generic maps:

\`\`\`ts
export function toCurried<A, B, C>(
  fn: (a: A, b: B) => C,
): (a: A) => (b: B) => C;

export function fromCurried<A, B, C>(
  fn: (a: A) => (b: B) => C,
): (a: A, b: B) => C;

export const makeValueRule: (basis: Basis) => (stream: Stream) => number;
\`\`\`

\`makeValueRule\` must call \`toCurried(valueUnits)\` and must not duplicate the value branches.
\`toCurried\` and \`fromCurried\` satisfy two round-trip equations for every input:

- \`fromCurried(toCurried(f))(a, b) = f(a, b)\`
- \`toCurried(fromCurried(g))(a)(b) = g(a)(b)\`

Let \`eval(rule, stream) = rule(stream)\`. With \`g: Basis × Stream → Value\`, the universal
property is \`eval ∘ (toCurried(g) × id_Stream) = g\`. The equation follows from the
definitions by function extensionality; tests check samples only.

The types \`(A × B) → C\` and \`A → (B → C)\` are isomorphic. For finite sets their cardinalities
agree: \`|C|^(|A| × |B|) = (|C|^|B|)^|A|\`. Treat \`Basis\` as a two-value set, \`Stream\` as a
three-value set and \`Value\` as a five-value set when you compute the counts for the checks.

### Sum and product isomorphisms

Define the tagged sum:

\`\`\`ts
export type Either<A, B> =
  | { readonly tag: 'left'; readonly value: A }
  | { readonly tag: 'right'; readonly value: B };
\`\`\`

Write these generic converters with the exact readonly pair and function types:

\`\`\`ts
export function toHandlers<A, B, C>(
  fn: (value: Either<A, B>) => C,
): readonly [(a: A) => C, (b: B) => C];

export function fromHandlers<A, B, C>(
  handlers: readonly [(a: A) => C, (b: B) => C],
): (value: Either<A, B>) => C;

export function toProjections<A, B, C>(
  fn: (a: A) => readonly [B, C],
): readonly [(a: A) => B, (a: A) => C];

export function fromProjections<A, B, C>(
  projections: readonly [(a: A) => B, (a: A) => C],
): (a: A) => readonly [B, C];
\`\`\`

They witness the isomorphisms:

- \`(Either<A, B>) → C ≅ (A → C) × (B → C)\`
- \`A → (B × C) ≅ (A → B) × (A → C)\`

Both directions must satisfy both round trips:

- \`fromHandlers(toHandlers(f)) = f\` and \`toHandlers(fromHandlers([g, h])) = [g, h]\`
  (componentwise on the pair of handlers).
- \`fromProjections(toProjections(f)) = f\` and
  \`toProjections(fromProjections([g, h])) = [g, h]\` (componentwise on the pair of
  projections).

\`fromHandlers\` must use an exhaustive \`switch\` over the two tags with an \`assertNever\`
default. \`toHandlers\` builds the left and right handlers from \`f\`. \`toProjections\` applies
\`f\` and reads the two pair positions; \`fromProjections\` returns a readonly pair from the two
projections. Keep inputs unchanged.

For finite sets, use \`|C|^|A| · |C|^|B| = |C|^(|A| + |B|)\` for the sum and
\`(|B| · |C|)^|A| = |B|^|A| · |C|^|A|\` for the product. The checks give concrete finite sizes
for both counts.

### Required API and file layout

The project is a TypeScript library with at least these exports (file split is your choice; a
small split by concern is recommended):

\`\`\`ts
export type FourNumbers = readonly [number, number, number, number];
export type BasisName = 'basis-a' | 'basis-b';
export type Basis = {
  readonly name: BasisName;
  readonly weights: FourNumbers;
};
export type Stream = {
  readonly payments: FourNumbers;
};
export type Either<A, B> =
  | { readonly tag: 'left'; readonly value: A }
  | { readonly tag: 'right'; readonly value: B };
export type PaymentOption =
  | { readonly tag: 'level'; readonly annualUnits: number }
  | { readonly tag: 'schedule'; readonly stream: Stream };

export const BASIS_A: Basis;
export const BASIS_B: Basis;

export function valueUnits(basis: Basis, stream: Stream): number;
export function equivalent(basis: Basis, first: Stream, second: Stream): boolean;
export function toCurried<A, B, C>(
  fn: (a: A, b: B) => C,
): (a: A) => (b: B) => C;
export function fromCurried<A, B, C>(
  fn: (a: A) => (b: B) => C,
): (a: A, b: B) => C;
export const makeValueRule: (basis: Basis) => (stream: Stream) => number;

export function toHandlers<A, B, C>(
  fn: (value: Either<A, B>) => C,
): readonly [(a: A) => C, (b: B) => C];
export function fromHandlers<A, B, C>(
  handlers: readonly [(a: A) => C, (b: B) => C],
): (value: Either<A, B>) => C;
export function toProjections<A, B, C>(
  fn: (a: A) => readonly [B, C],
): readonly [(a: A) => B, (a: A) => C];
export function fromProjections<A, B, C>(
  projections: readonly [(a: A) => B, (a: A) => C],
): (a: A) => readonly [B, C];

export function optionStream(option: PaymentOption): Stream;
export function valueOption(basis: Basis, option: PaymentOption): number;
export function equivalentOption(
  basis: Basis,
  first: PaymentOption,
  second: PaymentOption,
): boolean;
export function matchOption<A>(
  option: PaymentOption,
  cases: {
    readonly level: (annualUnits: number) => A;
    readonly schedule: (stream: Stream) => A;
  },
): A;
export function equivalenceClasses(
  basis: Basis,
  streams: readonly Stream[],
): readonly (readonly Stream[])[];
\`\`\`

### Verification and honest limits

Use the pinned TypeScript 7.0.2 compiler with \`strict\` enabled and Node.js from the course
baseline. No \`any\`, no unchecked casts and no unexpected or uncommented suppressed errors. If
you use \`@ts-expect-error\` for a negative compile test, each directive must be active, commented
and justified.

Run \`npx tsc --noEmit\`, then the test command in your own project. Record the actual command
and exit status. Tests must cover:

- Bases and values: both basis constants, values of \`S\` and \`R\` under both bases, equivalence
  under one basis only, relation samples, bounded integer inputs and frozen inputs.
- Currying: both round trips on at least two samples, direct-call agreement under both bases,
  configured rules that keep their own basis and both finite exponential counts.
- Handlers and projections: both directions of both round trips, equality on every sample
  branch or projection, sample handlers using \`Basis\` and \`Stream\`, and both finite counts.
- Options: both tags, level/schedule equivalence under both bases, every \`matchOption\` branch,
  a missing-handler compile-only test and \`assertNever\`.
- Classes: relation properties, partition groups sorted by value, input order and duplicates
  kept, empty input, no mutation, both bases, the class count and the class size in \`U\`.
- Purity and scope: repeated calls with frozen inputs return equal results, inputs are not
  mutated, and the library imports no React, storage, browser, network, clock or random API.

The compiler checks the declared types. It does not prove that a function is total or pure for
every input, and tests check samples, not every value. The round-trip equations and
equivalence-relation properties follow from the definitions; the finite counts and class
counts apply to the stated bounded universe. C02 does not validate untrusted inputs, value a
defined-benefit pension, use real actuarial tables, handle money or rounding, or produce a
legal or plan-administration result. The browser build has no TypeScript compiler or
execution sandbox, so all execution evidence comes from your terminal or editor.

## Acceptance criteria

| ID | Acceptance criterion |
|---|---|
| AC-01 | The required types and constants exist with readonly fields and readonly four-number tuples, literal \`BasisName\` and \`PaymentOption\` tags, no \`any\` and no unchecked type assertion. |
| AC-02 | \`BASIS_A\` and \`BASIS_B\` equal the names and weights in the brief. \`valueUnits\` computes the exact integer weighted sum without division, rounding or mutation; \`equivalent\` compares values under the supplied basis only. |
| AC-03 | The evidence shows that equivalence under a fixed basis is reflexive, symmetric and transitive, that a pair can be equivalent under one basis and not the other, and that the weights are fictional and not real discount, mortality or survival factors. |
| AC-04 | \`PaymentOption\`, \`optionStream\`, \`valueOption\` and \`equivalentOption\` match the brief. \`matchOption\` switches over both tags, passes each payload to the matching handler and uses \`assertNever\`; a missing handler or a new unhandled tag fails to compile. |
| AC-05 | \`equivalenceClasses\` groups by exact value units, returns groups sorted by ascending value, keeps input order and duplicates inside each group, handles empty input without mutation and agrees with \`equivalent\`. |
| AC-06 | Generic \`toCurried\` and \`fromCurried\` compile with the declared types; \`makeValueRule = toCurried(valueUnits)\`; both round-trip equations are stated and checked on samples in both directions. The evidence names the universal-property equation and distinguishes the definition proof from sample tests. |
| AC-07 | Generic \`toHandlers\`, \`fromHandlers\`, \`toProjections\` and \`fromProjections\` compile with the declared types; both round-trip equations for each isomorphism are stated and checked, including componentwise equality of handler pairs and projection pairs. |
| AC-08 | The evidence computes both finite exponential counts for \`Basis × Stream → Value\` and its curried form, both finite counts for the sum isomorphism and both finite counts for the product isomorphism, from the stated set sizes. |
| AC-09 | The evidence derives the number of equivalence classes in \`U\` and the size of the class of \`[200, 0, 0, 200]\` under \`BASIS_A\`, and explains why classes partition the streams rather than equal the streams. |
| AC-10 | The evidence finds the equivalent level payment for \`[100, 200, 300, 400]\` under both bases, shows which level option the reversed schedule \`[400, 300, 200, 100]\` matches under each basis, and identifies the single basis for a level option of 200 annual units against the reversed schedule. |
| AC-11 | The library is deterministic and pure: no input mutation, no \`Date\`, \`Math.random\`, I/O, network, React, browser or storage APIs; repeated calls with frozen inputs return equal results. |
| AC-12 | The project passes \`npx tsc --noEmit\` under TypeScript 7.0.2 with \`strict\`; no error is suppressed without an explicit, active negative-test directive and a comment. |
| AC-13 | Deterministic tests cover AC-02 to AC-12, including both option tags, every \`matchOption\` branch, both bases, partition properties, empty input, duplicates and purity. The evidence records the actual test command and result. |
| AC-14 | The evidence notes fit within the 2,000-character capstone limit and the five part evidence fields are non-blank. They list files, commands, observed results, the key design decisions, the relative-equivalence analysis, the partition counts and the limits. They do not claim results that did not occur. All data and rules are labelled fictional with the source and date above; the project stays inside C02 scope. |
`;export{e as default};
//# sourceMappingURL=C02-brief-en-B9-8Z7AF.js.map
