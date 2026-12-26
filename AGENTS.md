# Working agreement for agents

This file is tool-neutral. It applies to any agent or person who changes this repository.

## Source of truth

`docs/REQUIREMENTS.md` and ADR 0027 are the baseline for all work. The original specification (SPEC-v1)
is lost: the first agent session did not save it (OI-001). Do not ask the owner for it. Do not weaken a requirement. Do not remove a requirement. Material deviations need
owner approval and an ADR.

## Before you edit

1. Run `git status` and `git log --oneline -5`.
2. Read `docs/REQUIREMENTS.md`, `docs/ARCHITECTURE.md`, the ADRs and `docs/ACCEPTANCE-GATES.md`.
3. Read `docs/OPEN-ITEMS.md`. Do not start an item that is blocked.
4. Read the amendments in `docs/amendments/`. They take precedence over SPEC-v1 where they conflict.
5. Read `docs/ADR/0027*` and `docs/V1-PLAN.md`. ADR 0027 overrides the specification, the amendments,
   PRODUCT.md and this file where they conflict.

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
  (AMD-002). The lessons are agent-written drafts with references. Do not mark a lesson
  published until `npm run validate:provenance` passes.
- Do not push, merge, publish or deploy without owner authorization.

## Skills and editorial standard

- Read `skills/categorical-pedagogy/SKILL.md` and the applicable reference file before you author
  or review learner-facing text.
- The skill covers lessons, exercises, hints, feedback, the glossary, diagrams, captions, workbench
  guidance and the Excel material.
- Use the skill at development time only. It is never a runtime dependency and never calls an
  external service.
- The specification and the amendments take precedence over the skill. Record a conflict instead of
  following the skill.
- ADR 0031 replaces the controlled style of AMD-014 with a patient tutor voice in natural English and
  natural Spanish. The rules are in `skills/categorical-pedagogy/references/writing-rules.md`.
- Do not claim human review of the text or of the Spanish.

## Checks before you report

```bash
npm run typecheck
npm test
npm run validate:content
npm run build
```
