# AMD-010 gap matrix

Baseline: AMD-010 revision 1.0, gate G30. This file records what exists, what is missing and what
blocks each subgate. It claims no pass. The gate rows live in `docs/ACCEPTANCE-GATES.md`, and the
requirements are R-R01 to R-R18 in `docs/REQUIREMENTS.md`.

Inspected on 2026-12-11 at commit `099452d`, with this documentation change in the working tree.

## Summary

- The design tokens exist in `apps/web/src/styles.css`, with light and dark themes, TypeScript blue
  as the accent and system fonts. There are no tokens for valid, unresolved and invalid states, and
  no motion tokens.
- The lesson shell, the workbench and the status badge exist. There is no reference panel, no
  versioned player and no reduced-motion mode.
- The canonical diagram IR has six model kinds and 36 fixtures. No component renders it. ADR 0009
  chose React Flow and plain SVG, but neither is installed.
- No `media/` folder, no `public/media`, no manifest, no render script and no clip exist.
- No GSAP, Manim, LaTeX or FFmpeg toolchain is installed. No license inventory exists.
- Seven of the twelve clip subjects belong to modules that are stubs: M10, M11, M12, M13, M14,
  M25 and M38. A clip cannot link to a real lesson and an active practice task yet.
- 6 of 18 subgates have evidence: G30.01 to G30.05 and G30.16 are `PARTIAL`. The other 12 are
  `NOT VERIFIED`.

## Subgate by subgate

| Subgate | Exists | Missing | Next step or blocker |
|---|---|---|---|
| G30.01 | Tokens, light and dark themes, lesson shell, workbench, status badge | State and motion tokens, motion components, reference panel | Token pass, then the player shell |
| G30.02 | Both themes, both dictionaries, focus ring | Measured contrast, keyboard flow review, narrow-width review | Audit with screenshots and a contrast tool |
| G30.03 | Stable ids for objects, arrows, ports and states in the IR | A renderer, linked selection and an invalid-state view | Build the SVG renderer from the IR |
| G30.04 | The pure `composition` model with 9 tests and the visual that reads it | A second visual and a semantic-state test in the browser | Add tests per model |
| G30.05 | Previous, next, play, pause, reset, reduced motion and a text trace | A speed control and a browser test | Add speed, then a Playwright test |
| G30.06 | Monoidal string-diagram IR with negative fixtures | Animation that follows the same rules and its own negative tests | After the renderer |
| G30.07 | Nothing | 12 reviewed clips, each with a lesson and a practice link | Lesson schema media field; content in M08 to M38 |
| G30.08 | Nothing | Claim, prerequisites, storyboard and frame review per clip | Media workflow, then review |
| G30.09 | Nothing | Poster, ordered static steps, bilingual transcript per clip | Media workflow, then bilingual text |
| G30.10 | Nothing | Manifest schema, validator and real entries with hashes | Media schema and `scripts/verify-media.mjs` |
| G30.11 | Nothing | Pinned Manim environment, render script and one real render | Install and pin the toolchain; render MV07 |
| G30.12 | The hosted build | Local clips, posters and play-on-demand loading | After the first clip and the lesson field |
| G30.13 | The offline single-file build | Static steps and an equivalent explanation inside the file | After the clips and the static steps |
| G30.14 | The OI-013 bundle measurement process | Media size, load time and memory measurements | After real assets exist |
| G30.15 | Nothing | Three local skills under `skills/` and review evidence that uses them | Write the skills, then apply them in the slice |
| G30.16 | No Remotion, no paid dependency, no paid service, no spend | A license inventory for the media toolchain and any new dependency | License record before the first install |
| G30.17 | Nothing | Visual regression tests and a manual pedagogical review | Playwright snapshots in CI, then review |
| G30.18 | The four checks pass | Passing results for G01–G29 | Grows with each later phase |

## Work order

1. Add state and motion tokens, measure contrast and record the design review.
2. Write the core motion model with a pure reducer and tests for valid and invalid states.
3. Build the SVG renderer and the player: play, pause, step, reset, speed, no-motion mode and a text
   trace. Use native SVG and CSS; add GSAP only if a real timeline needs it.
4. Add the media manifest schema, the validator, the render script and a pinned Manim environment.
5. Produce the MV07 slice with a poster, static steps and a bilingual transcript. Verify metadata,
   hash and frames.
6. Extend the lesson schema with media and static-step links, with a migration.
7. Author M08, then integrate the slice. Produce the other clips as their modules are written.
8. Measure the hosted and offline budgets, add visual regression tests and run the manual review.
9. Collect G30 evidence and record each result.

## Blockers

- **Content:** seven clip subjects belong to stub modules. G30.07 requires a real lesson and an
  active practice task, so the gate cannot pass before that content exists.
- **Toolchain:** Manim, LaTeX and FFmpeg are not installed. Install them free, pin the versions and
  record the licenses. Renders can exceed the command time limit, so run them in the background.
- **Browser tests:** local Playwright cannot start in this environment. CI runs the browser job, and
  visual review needs the preview and screenshots.
- **GSAP:** its standard license is no-charge but not open source. Native SVG and CSS avoid the
  question; any use needs a pinned version and a license record.
- **Offline build:** the single file cannot carry 36 MiB of video. Static steps stay inside it; the
  media pack is optional.
- **Review:** the mathematical and pedagogical review needs a person. Automation checks metadata,
  not correctness.
- **Gate G30.18:** it needs all gates G01 to G29. That is long-term.
