# Mathematical precision

Distinguish values, types, objects, morphisms, functions and type constructors. Define the mathematical model before asserting its laws. Pure total functions with a stated equality notion are not interchangeable with arbitrary JavaScript functions.

- `1` is a singleton type, not absence itself. An absence tag is a chosen representation. With strict null checking, null and undefined are distinct singleton types. Do not equate void with the mathematical unit type unconditionally.
- `A + B` is a disjoint sum. A plain TypeScript union can overlap. Tagged alternatives can model a sum under the stated representation assumptions.
- `B^A` is the mathematical function space; finite cardinality is |B| raised to |A|. TypeScript function signatures alone do not enforce totality or purity.
- A type constructor alone is not a functor. A functor maps objects and morphisms and preserves identities and composition. Wrapping a value is not lifting a function.
- Type isomorphism is not literal type equality. Assignability, structural equality and runtime identity are distinct.
- Dimensional consistency, type checking and business correctness do not imply one another in general. State units and payment-frequency conventions explicitly.
- Finite test cases supply evidence, not general proof. Preserve exact expected results and rounding rules.

## Example of semantic review

Unsafe rewrite: “Option is just null.”

Correct: “Option represents two alternatives: absence, or presence of a value of type A. A nullable union can collapse the distinction when A itself admits null. A tagged union can preserve it.”

If source and revised prose disagree on a mathematical claim, stop the editorial change and record a defect. Do not silently repair an oracle or weaken a test.
