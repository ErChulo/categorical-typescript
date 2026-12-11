# Working agreement for agents

This file is tool-neutral. It applies to any agent or person who changes this repository.

## Source of truth

The owner specification is the baseline for all work. It is referenced in
`docs/REQUIREMENTS.md` as SPEC-v1. Every requirement ID in that file points to a section of the
specification. Do not weaken a requirement. Do not remove a requirement. Material deviations need
owner approval and an ADR.

## Before you edit

1. Run `git status` and `git log --oneline -5`.
2. Read `docs/REQUIREMENTS.md`, `docs/ARCHITECTURE.md`, the ADRs and `docs/ACCEPTANCE-GATES.md`.
3. Read `docs/OPEN-ITEMS.md`. Do not start an item that is blocked.
4. Read the amendments in `docs/amendments/`. AMD-001 to AMD-009 take precedence over SPEC-v1
   where they conflict.

## Rules

- Use synthetic data only. No real participant, employer, claim or office record.
- Label every pension, insurance and finance formula as fictional, with its source and date.
- Keep the core packages free of browser, React and storage imports. Core is pure.
- Do not add an LLM, an API key, a provider SDK, a backend, telemetry or a runtime CDN.
- Do not use `eval`, `new Function` or a main-realm script runner for learner code.
- Every code example in content must compile under the declared TypeScript configuration.
- Do not claim a command ran if you did not run it. Label simulated terminal output.
- Do not weaken a test to get a green result. Record corrections with an independent derivation.
- Give every new claim a manifest source record and a stored snapshot before you write the text
  (AMD-002). The two existing lessons are pending drafts with references. Do not mark a lesson
  published until `npm run validate:provenance` passes.
- Do not push, merge, publish or deploy without owner authorization.

## Checks before you report

```bash
npm run typecheck
npm test
npm run validate:content
npm run build
```
