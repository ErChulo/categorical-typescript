---
name: categorical-pedagogy
description: Author and review Categorical TypeScript instructional content in the voice of a patient tutor, with engineering motivation, mathematical precision, prerequisite continuity and English-Spanish parity. Use for lessons, exercises, hints, feedback, diagrams, captions and supplementary labs.
---
# Categorical pedagogy — v2.0

## Procedure

1. Read the applicable master specification and amendments. Identify content ID, objective, mastered prerequisites, source references, domain assumptions and assessment contract.
2. Classify the task: mechanics, mathematical construction, applied engineering, review/feedback or supplementary material. Read the relevant references below.
3. Draft or revise the content. Make the engineering need explicit when applicable. Start from a problem the learner knows, give the idea in everyday words with a small example, then the technical name, the formal definition and executable verification. Do not force this pattern on small syntax drills.
4. Compare the revised content to the original semantic contract. Check every equation, identifier, unit, code branch and expected result. Log actual defects separately.
5. Review English and Spanish independently for clarity, then compare meaning. Keep code semantics and stable IDs unchanged.
6. Execute applicable checks; record evidence with the editorial checklist. Leave unsupported claims unverified. Do not claim human review or actual execution unless performed.

## Reference files

- `references/writing-rules.md`: the tutor voice, with examples.
- `references/instructional-patterns.md`: lesson, exercise and feedback structures.
- `references/engineering-motivation.md`: practical need and tradeoffs.
- `references/mathematical-precision.md`: semantic safeguards and counterexamples.
- `references/bilingual-style.md`: bilingual review.
- `references/editorial-checklist.md`: review evidence and disposition.

## Boundaries

Use only during development. No external AI service or new runtime dependency. Preserve all approved requirements, grading thresholds, exercise counts and source policies. ADR 0031 sets the voice and the grading rule. If another requirement conflicts with this skill, the governing specification takes precedence; record the conflict. Do not use this skill for AI-detector evasion.
