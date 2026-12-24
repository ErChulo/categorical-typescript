# ADR 0028 — The theme can follow the device

Date: 2026-12-24
Status: Accepted
Owner decision: 2026-12-24, owner approved all 25 findings of the design critique. Finding F24 asks
for a "System" theme.

## Context

The progress record stored `dark` or `light`, and a new learner always started with `light`. The app
ignored the dark setting of the device.

## Decision

1. The theme setting is `system`, `dark` or `light`. A new record starts with `system`.
2. The progress schema goes from version 7 to version 8, because an older app cannot read `system`.
   A version 1 to 7 file keeps its stored theme.
3. The top bar keeps two segments, because a third one does not fit at 320px. They show the theme on
   the screen, and a click stores that theme. Settings has the three choices.

## Consequences

- An app from before this decision rejects a version 8 file.
- A learner with a stored record sees no change until they select "System" in Settings.
