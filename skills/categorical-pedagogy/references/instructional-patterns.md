# Instructional patterns

## Major abstraction

Need → known solution → new constraint → limitation → alternatives → diagram → formal definition → code → verification → engineering benefit. Use only introduced prerequisites; label previews. End with a decision or transfer task, not a generic recap.

## Mechanics lesson

Show the syntax, identify each new token, predict behavior, compile or run, compare with a counterexample, then let the learner construct a new example. Ground mechanics in actual official sources as AMD-003 requires.

Example: after teaching union syntax, ask why a leading `|` is permitted and whether removing it changes the type. Verify both declarations with the pinned compiler.

## Exercise

State the objective, inputs, assumptions, units, constraints, expected artifact and applicable grading rules. Ask the learner to decide before revealing the solution. For a complete applied exercise retain S01–S08. For optional Excel labs retain self-checks without grades.

## Feedback

Use observation → violated rule → next action. Example: “Your function reads data before checking the tag. The Absent branch has no declared data property. Narrow the union before accessing data.” Do not reveal the full answer in a first hint. Distinguish compiler errors, runtime errors and business-rule errors.

## Dynamic visuals

Introduce the starting state, ask for a prediction, show the transformation, identify the invariant and link to the relevant equation and code. Use learner-controlled steps and an equivalent static/text representation. Do not add motion for decoration.
