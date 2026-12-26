# Instructional patterns

## Major abstraction

Need → known solution → new constraint → limitation → alternatives → diagram → formal definition → code → verification → engineering benefit. Use only introduced prerequisites; label previews. End with a decision or transfer task, not a generic recap.

## Mechanics lesson

Show the syntax, identify each new token, predict behavior, compile or run, compare with a counterexample, then let the learner construct a new example. Ground mechanics in actual official sources as AMD-003 requires.

Example: after teaching union syntax, ask why a leading `|` is permitted and whether removing it changes the type. Verify both declarations with the pinned compiler.

## Exercise

Say what the learner will do and why it helps. Then give the inputs, assumptions, units and constraints, and what a finished answer looks like. Ask the learner to decide before revealing the solution. For a complete applied exercise retain S01–S08. For optional Excel labs retain self-checks without grades.

## Feedback

Say what happened, why, and what to try next. Example: “Your function reads `data` before it knows which case it has. An absent record has no `data`, so there's nothing to read. Check the tag first, and TypeScript will let you in.” Distinguish compiler errors, runtime errors and business-rule errors.

An assessment question has two texts. The `hint` appears after a wrong answer: it points at the step that usually goes wrong and never gives the answer. The `why` appears after a right one, or next to the expected answer: it gives the reasoning in one to three sentences, so that a learner who was wrong now understands.

Ask about understanding, not about memory. A question about a compiler error asks what the compiler rejects and gives the choices; it does not ask for the number of the error.

## Dynamic visuals

Introduce the starting state, ask for a prediction, show the transformation, identify the invariant and link to the relevant equation and code. Use learner-controlled steps and an equivalent static/text representation. Do not add motion for decoration.
