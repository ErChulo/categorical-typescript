# Editorial checklist and evidence

For every learner-facing content item record ID, revision, language, classification, prerequisite IDs, sources, reviewer type, date, findings, disposition and evidence paths. Mark each applicable check PASS, FAIL or BLOCKED; justify non-applicability. A second pass by the same agent is not independent human review.

- Objective is clear; entry assumptions and required prerequisites are taught.
- The text follows `writing-rules.md`: a known problem first, the idea before its name, connected sentences, no filler or forced excitement.
- Major abstraction follows a genuine need, alternatives, formal definition and practical benefit.
- Symbols, equations, types, diagrams, units and code agree.
- Mathematical assumptions, limitations and counterexamples are explicit.
- Exercise and feedback preserve assessment contract, difficulty and solution-disclosure policy.
- Source provenance, license and fictional-domain labels are correct.
- English and Spanish convey equivalent meaning; UI and captions remain usable.
- Applicable compiler, runtime, oracle, prerequisite, content and UI checks actually ran and passed.
- Stable IDs and progress are preserved or migrated through approved procedures.

Suggested machine-readable fields: contentId, oldRevision, newRevision, language, issueIds, reviewerType, semanticReview, proseReview, parityReview, checks, commands, exitCodes, evidencePaths, disposition. Use the existing schema when compatible; do not create an unnecessary parallel system.

Summarize coverage by content type and language. List unresolved issues and unreviewed drafts separately. Readability scores may flag items for inspection; they do not determine acceptance. Do not claim G34 passes from a sample or a green build alone.
