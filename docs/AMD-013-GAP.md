# AMD-013 gap matrix

Baseline: AMD-013 revision 1.0, gate G33. This file records what exists, what is missing and what
blocks each subgate. It claims no pass. The gate rows live in `docs/ACCEPTANCE-GATES.md`, and the
requirements are R-U01 to R-U20 in `docs/REQUIREMENTS.md`.

Inspected on 2026-12-11, with this change in the working tree.

## Summary

- `packages/course-core/src/completion.ts` holds the one completion predicate. It needs all 43
  modules passed, the six required capstones passed and no unresolved critical error, and it does
  not read the Excel track. Tests cover a complete record, each missing part and the Excel case.
- Progress schema 3 stores capstone passes, course runs and archived runs. A test covers the
  migration from version 2.
- Nothing else exists. There is no certificate record, no name dialog, no preview, no print view,
  no ID generation, no storage or export of a certificate, no `api/` folder, no artwork file and no
  email sending.
- `vercel.json` exists and rewrites every path to `index.html`, so an `/api` path needs an explicit
  exclusion before any endpoint ships.
- No module or capstone can pass in the browser, because `markModulePassed` is called only by
  tests and no capstone evidence exists. The predicate is therefore correct but cannot be reached
  by a learner today.
- Subgate status: no `PASS`. G33.01, G33.04, G33.17 and G33.18 are `PARTIAL`; all other rows
  are `NOT STARTED`.

## Subgate by subgate

| Subgate | Exists | Missing | Next step or blocker |
|---|---|---|---|
| G33.01 | `courseComplete` in `completion.ts`, with the critical-error rule: an error clears only on a later pass for the same module, and tests cover both cases | A UI path that opens issuance only on completion; capstone evidence in the app | Wire the predicate at the completion event |
| G33.02 | None | The three-field dialog, first-completion trigger, dismissal and resume | Build after the artwork and predicate wiring |
| G33.03 | None | Name rules: Unicode letters, spaces, apostrophes, hyphens, trimming, control-character rejection, length caps, escaping | Add a pure validator with tests |
| G33.04 | `completion.ts` ignores the Excel track; a test covers it | An end-to-end check | Add with the issuance flow |
| G33.05 | None | The artwork file, the clean static layer, placeholder removal, the balanced rule and the correct commutative square | Owner must supply `ornate_categorical_typescript_certificate.png` |
| G33.06 | None | Both print layouts, both languages and accessible text | Build with the print view |
| G33.07 | None | Letter landscape, A4 fit, long-name fitting, one page | Print rules and a PDF sample |
| G33.08 | None | `CT-` plus UUID v4 with `crypto.randomUUID()` and a `getRandomValues()` fallback, with tests | Add the pure ID module |
| G33.09 | None | Reprint, reload, import and language-change preservation of ID, date and version | Certificate storage step |
| G33.10 | Run archive fields exist in the progress schema | Certificate records, a new ID per completed run, survival across resets | Certificate storage step |
| G33.11 | Versioned progress storage and export/import exist for progress and drafts | Certificates in the archive, the migration and the storage-failure recovery path | Extend the storage schema |
| G33.12 | None | Consent control, request body of date, version and ID only, disclosure text | Endpoint step, after owner answers |
| G33.13 | `vercel.json` exists | The function, server-only variables and the `/api` rewrite exclusion | Endpoint step, after owner answers |
| G33.14 | None | Method, content type, body size, exact schema, date, UUID and injection rejection tests | Endpoint step |
| G33.15 | None | Rate limits, quota ceiling, idempotency and retention notes | Needs a verified free-tier control |
| G33.16 | None | One authorized test message to the owner inbox | BLOCKED: needs the recipient, the secret and owner authorization |
| G33.17 | The offline build makes no request and the app has no network client | A certificate to print offline and a notification-failure test | Build with the print view |
| G33.18 | No paid dependency, upgrade or domain exists | Documented plan eligibility and a cost ceiling | Check Vercel and Resend terms at deployment |
| G33.19 | None | The local-assessment and no-accreditation statement, in both languages | Add with the print view |
| G33.20 | `npm run typecheck`, `npm test`, `npm run validate:content` and `npm run build` pass | The existing gates are not all passing | Continue the gate work |
