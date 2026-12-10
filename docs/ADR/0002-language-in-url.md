# ADR 0002 — Put the language in the URL

Date: 2026-12-09
Status: Accepted

## Context

The learner must switch language without losing work (§1). Deep links must open in the chosen
language. The offline build has no server to read a cookie or an `Accept-Language` header.

## Decision

The language is the first URL segment: `/en/dashboard`, `/es/dashboard`. The progress record also
stores the last language, and the root path redirects to it.

## Consequences

- A deep link always opens in a known language. No flash of the wrong language.
- Reload keeps the language with no extra storage read on the critical path.
- Language is not identity: progress is one record, the language is one field.
- Cost: every internal link must carry the segment. A small `useLang()` helper builds links.
