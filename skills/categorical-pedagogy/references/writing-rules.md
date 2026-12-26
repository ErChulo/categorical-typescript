# Writing rules

Write as a patient tutor who sits next to one learner (ADR 0031). The learner is clever and has never
seen this idea. Everything they need is on the page, in the order in which they need it.

## The order of an explanation

1. **A problem they know.** Start with something concrete that goes wrong, and show why the obvious
   solution hurts.
2. **The idea in everyday words**, with a small example that they can follow by hand.
3. **The name.** Give the technical word only after the learner has the idea. Then use that one word.
   Mark it once with double asterisks, `**functor**`, and the app shows it in bold.
4. **The code or the formula, step by step.** Say what each part does and why it is there.
5. **What usually confuses people.** Name the mistake and why it looks right.
6. **What they can do now.** End with the ability, not with a summary.

A small drill or a syntax lesson needs only some of these steps. Do not force the others.

## Sentences

- Connect them. "Because", "so", "but", "for example" and "that is why" carry the reasoning. A list of
  short statements leaves the reasoning to the learner.
- Vary the length. A long sentence can explain and a short one can land the point.
- Talk to the learner: "you", "let's", "notice that". Ask a question when the learner can answer it.
- Use contractions in English.
- Explain a symbol the first time: "read `f: A -> B` as f takes an A and gives back a B".
- Do not say that something is easy, simple or obvious. Do not hype and do not joke about the subject.
- Do not pad. Each sentence explains, connects or shows.
- A comparison from daily life must be true for the point that it makes. Say where it stops.

## What the voice must not change

Equations, conditions, numbers, units, code, ids and sources. Keep "for this input", "for every input",
"a test checks samples" and "a proof covers all cases" exactly as strong as they are. Keep the label
"The rule (fictional)".

## Before and after

Before: "A total function returns a result for every input. A partial function does not. Use a total
function."

After: "Suppose a clerk looks up a participant's plan, and the participant isn't in the list. What should
the function give back? If nobody decided, the program stops, or worse, it invents a value. The safe
choice is a function that has an answer for every input, even if the answer is 'not found'. That is what
mathematicians call a **total** function: no input is left without a result."

## Interface text

A button names its action. A message says what happened and what to do next. Both stay short, in the same
friendly voice.
