# AMD-013 gap matrix

Baseline: AMD-013 revision 1.1, gate G33. This file records what exists, what is missing and what
blocks each subgate. It claims no pass. The gate rows live in `docs/ACCEPTANCE-GATES.md`, and the
requirements are R-U01 to R-U26 in `docs/REQUIREMENTS.md`.

Inspected on 2026-12-16, with this change in the working tree. Updated 2026-12-18: C01 (ADR 0015), C02 (ADR 0016), C03 (ADR 0017), C04 (ADR 0018), C05 (ADR 0019) and C06 (ADR 0020) are reviewed checks-only capstone pilots. Updated 2026-12-19: optional D01 (ADR 0021) is the first reviewed optional checks-only capstone pilot, optional D02 (ADR 0022) is the second and optional D03 (ADR 0023) is the third, optional D04 (ADR 0024) is the fourth and optional D05 (ADR 0025) is the fifth.

## Summary

- `packages/course-core/src/completion.ts` holds the one completion predicate. It needs all 43
  modules passed, the six required capstones passed and no unresolved critical error, and it does
  not read the Excel track. Tests cover a complete record, each missing part and the Excel case.
- Progress schema 6 stores capstone attempt history and pass evidence, course runs, archived runs and archived progress from chapter resets and course restarts, with migrations from versions 1 to 5; version 5 archived entries gain explicit chapter and run ids during migration. The one shared capstone gate requires a reviewed capstone assessment and a stored passing capstone attempt; C01, C02, C03, C04, C05 and C06 are reviewed required capstone pilots (registered 2026-12-18, ADR 0015, ADR 0016, ADR 0017, ADR 0018, ADR 0019 and ADR 0020) and optional D01, D02, D03, D04 and D05 are reviewed optional pilots (registered 2026-12-19, ADR 0021, ADR 0022, ADR 0023, ADR 0024 and ADR 0025), so their attempts and passes can be recorded while the remaining optional domain capstone D06 stays unreviewed.
- No certificate exists. There is no certificate record, no name dialog, no preview, no print view,
  no ID generation, no storage or export of a certificate, no direct PDF or PNG download, no
  `api/` folder, no artwork file and no email sending. Revision 1.1 adds the passing policy
  (G33.21, G33.22), whose block and checklist appear in English and Spanish on the assessment
  page and dashboard, and the two direct exports (G33.23 to G33.26), which are unbuilt.
- `vercel.json` exists and rewrites every path to `index.html`, so an `/api` path needs an explicit
  exclusion before any endpoint ships.
- Capstone workspaces exist, and `submitCapstoneAttempt` recomputes reviewed exact answers, records
  attempts through `addCapstoneAttempt`, and passes a passing attempt with evidence through
  `markCapstonePassed` in the same step; the reviewed five-part form and attempt history are
  shared. C01 through C06 and optional D01, D02, D03, D04 and D05 have bilingual briefs, acceptance criteria,
  owner-delegated author review records and real reviewed pilot assessments; their browser flow
  records real attempts and passes under a checks-only gate, though the browser does not
  compile or run project source (ADR 0014). The remaining optional domain capstone D06 remains
  review-pending. Completion cannot be reached
  by a learner today because modules other than M13 and M14 have no reviewed assessment and
  cannot pass (OI-026, OI-041).
- Subgate status: no `PASS`. G33.01, G33.04, G33.18, G33.20, G33.21 and G33.22 are `PARTIAL`;
  G33.16 is `BLOCKED`; the other 19 rows are `NOT STARTED`.

## Subgate by subgate

| Subgate | Exists | Missing | Next step or blocker |
|---|---|---|---|
| G33.01 | `courseComplete` in `completion.ts`, with the critical-error rule: an error clears only on a later pass for the same module, and tests cover both cases; capstone workspaces, the shared capstone gate and the reviewed C01 through C06 and optional D01, D02, D03, D04 and D05 checks-only pilots exist (bilingual briefs and review records in `docs/capstones/`; Chromium and WebKit smoke tests cover the C01 through C06 and D01 flow and Chromium covers D02, D03, D04 and D05), but modules other than M13 and M14 are unreviewed and cannot pass, so completion cannot be reached | A UI path that opens issuance only on completion; reviewed assessments for the remaining modules (OI-026); briefs and reviewed assessments for optional D06; project-source verification (OI-006, OI-035) | Wire the predicate at the completion event |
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
| G33.21 | `policy.ts` builds the numbers from `GRADING_THRESHOLD`, `MAX_SCORE`, the modules and capstones; `PassingPolicy` renders them in English and Spanish on the assessment page and dashboard; tests cover both languages | The certificate eligibility screen, which arrives with the certificate screen | Render the same block there in Step 4 |
| G33.22 | `eligibility` derives five items from the completion predicate and names outstanding ids; tests cover 89 failing, 90 passing, a critical error, optional capstones, a complete record and both languages | A per-item link to the work, and the certificate eligibility view | Add the links when the certificate screen exists |
| G33.23 | The browser Print / Save as PDF action exists as a print fallback only when a print view exists; none exists | A certificate screen, a one-page Letter landscape renderer and a PDF encoder; a PDF sample | Choose the PDF approach (local raster encoder or `pdf-lib`), then build and sample it |
| G33.24 | None | A canvas renderer at 3300 × 2550, the artwork layer, text at output resolution and a visual check | Same screen step; needs the owner artwork file |
| G33.25 | None | One rendering specification, identical metadata, long and accented name checks, and a test that export sends no notification | Build with the two exports |
| G33.26 | The offline build makes no request and ships one HTML file | A certificate export in the offline file, a failed-download path and a browser check with the network off | Test after the exports exist |
