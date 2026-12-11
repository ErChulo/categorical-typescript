# AMD-010-R1 — Responsive Layout and Adaptive Learning Workspace

**Project:** Categorical TypeScript  
**Repository:** `ErChulo/categorical-typescript`  
**Reference commit:** `299cb5592a6faa56ae46420d90131d35cf9b8e05`  
**Classification:** AMD-010 implementation refinement  
**Acceptance gates affected:** G18 and G30  
**Additional monetary budget:** $0

## 1. Objective

Optimize the application layout for all supported screen sizes and orientations. Use available screen space efficiently without reducing readability, increasing cognitive load or compromising instructional continuity. Transform the documentation-oriented layout into an adaptive mathematical learning workspace. Preserve the existing TypeScript visual identity, architecture and all approved amendments.

## 2. Identified layout limitation

At the reference commit, `apps/web/src/styles.css` defines:

```css
--rail: 15rem;
--max: 75rem;
--measure: 70ch;
```

The main container applies:

```css
.main {
  width: 100%;
  max-width: var(--max);
  margin: 0 auto;
}
```

At a root font size of 16 px, the main container cannot exceed 1,200 CSS pixels. At a viewport width of 1,920 CSS pixels, 37.5% of the horizontal viewport is outside this container. This is a source-code finding, not a measurement of the deployed page. Verify the behavior at the current commit before editing.

A limited reading width is useful for prose, but the global restriction is unnecessarily restrictive for mathematical diagrams, code editors and interactive laboratories. Do not resolve it by stretching instructional prose across the viewport.

## 3. Mandatory layout principles

Separate the layout constraints of the application shell, navigation, instructional prose, mathematical notation, diagrams, code editors, execution results, assessments and interactive laboratories.

- Retain a readable prose width of approximately 60–75 characters per line.
- Permit interactive workspaces to use available viewport width.
- Use CSS Grid, Flexbox and container queries where appropriate.
- Apply `min-width: 0` and appropriate intrinsic sizing to flexible panels. Contain overflow locally.
- Do not introduce a new layout framework unless a documented technical requirement justifies it.

## 4. Responsive layout modes

These thresholds are initial engineering targets. Adjust them when component-level testing demonstrates a better breakpoint. Do not identify a device solely by its viewport width. Consider viewport height, input capabilities and actual component dimensions.

| ID | Width (CSS px) | Required behavior |
|---|---:|---|
| R01 | ≥1600 | Use available horizontal workspace; collapsible navigation; simultaneous instructional material, diagrams and code when useful; resizable panels; independent diagram expansion and focus mode. |
| R02 | 1200–1599 | Two-panel workspace where appropriate; simultaneous diagram/code inspection; collapsible navigation; expandable secondary information; no unnecessary horizontal scrolling. |
| R03 | 1000–1199 | Reduce navigation footprint; two panels only when usable; permit switching between equations, diagrams, code and results; preserve synchronization. |
| R04 | 600–999 | Collapsible navigation; adapt to width and height; stacked panels or tabbed views; preserve access to all mathematical and programming functions. |
| R05 | <600 | Single column; one principal activity at a time; compact navigation; responsive diagrams; local scrolling for long code and equations; touch-compatible controls. |

## 5. Adaptive mathematical workspace

Provide a reusable workspace capable of displaying natural-language requirements, mathematical expressions, categorical diagrams, string diagrams, TypeScript source and declarations, compilation diagnostics, execution results and verification tests.

On large screens, permit simultaneous synchronized views. On smaller screens, permit the learner to switch between the same views without losing state. Preserve stable mathematical identifiers and traceability between representations. Do not duplicate mathematical state because the layout changes. Do not require every lesson to display multiple panels; select the layout according to the instructional activity.

## 6. Panel management

Implement expand, collapse, resize, focus and restore-default controls where appropriate. Persist user-selected layout preferences locally. Provide keyboard-accessible alternatives to pointer-based resizing. Enforce practical minimum panel dimensions and prevent resized panels from obscuring essential controls.

## 7. Orientation support

Support both portrait and landscape orientations on tablets and mobile devices. Preserve the current lesson, progress, selected exercise, unsaved code, diagram state, animation state, selected workspace view and applicable execution results when the orientation changes.

Do not reload the application or reset an exercise solely because orientation changes. For short landscape viewports, reduce unnecessary header and navigation height. Do not permanently obscure essential content behind sticky interface elements. Account for browser chrome, virtual keyboards and safe areas where relevant.

## 8. Mathematical diagrams and animations

Preserve AMD-004 and AMD-010. Diagrams must scale to available space, preserve mathematical semantics, support zoom and pan where necessary, retain readable labels, support touch and keyboard interactions, and provide accessible textual alternatives.

SVG and GSAP animations must adapt to container dimensions. A layout change must not alter the mathematical model. Prevent duplicate timelines, accumulated event listeners and inconsistent animation state during resizing. Preserve reduced-motion alternatives. Manim microvideos must adapt to containers without distortion or unintended cropping.

## 9. Code editor requirements

The TypeScript editor must adapt to available space, preserve syntax highlighting, cursor position, selections and unsaved code, support local horizontal scrolling for long lines and optional line wrapping, keep diagnostics and execution controls accessible, and support touch and keyboard interactions. Do not shrink source code to an unreadable font size to fit narrow screens.

## 10. Visual design requirements

Preserve TypeScript blue, existing light and dark themes, technical typography, minimalist surfaces, consistent mathematical color semantics, accessible contrast, visible keyboard focus and English/Spanish parity.

Do not fill unused space with decorative cards, redundant information or unnecessary animation. Use additional space only when it improves learning. Whitespace in reading-only views is acceptable when intentional.

## 11. Mandatory viewport test matrix

Execute browser tests at these minimum CSS viewport dimensions:

| ID | Width | Height | Classification |
|---|---:|---:|---|
| VP01 | 2560 | 1440 | Large desktop |
| VP02 | 1920 | 1080 | Desktop |
| VP03 | 1440 | 900 | Laptop |
| VP04 | 1366 | 768 | Laptop |
| VP05 | 1280 | 720 | Compact laptop |
| VP06 | 1180 | 820 | Tablet landscape |
| VP07 | 820 | 1180 | Tablet portrait |
| VP08 | 1024 | 768 | Tablet landscape |
| VP09 | 768 | 1024 | Tablet portrait |
| VP10 | 932 | 430 | Mobile landscape |
| VP11 | 430 | 932 | Mobile portrait |
| VP12 | 844 | 390 | Mobile landscape |
| VP13 | 390 | 844 | Mobile portrait |
| VP14 | 568 | 320 | Small mobile landscape |
| VP15 | 320 | 568 | Small mobile portrait |

Test both languages and both themes. Use Chromium, Firefox and WebKit where available. Distinguish browser-engine emulation from actual physical-device tests. Record unavailable environments as blocked or unverified. Include browser zoom and touch emulation checks. Test both hosted and offline builds.

## 12. Mandatory interaction tests

Test all implemented primary routes. Verify navigation opening/closing, lesson navigation, panel resizing, diagram expansion/restoration, source editing, viewport resizing, orientation changes, workspace switching, language switching, theme switching, available animation playback, reduced-motion mode, and saving/reopening learner work.

For functionality not yet implemented, record verification as pending or blocked. Do not claim PASS. Keep regression checks for future components so that later implementation must satisfy the same requirements.

## 13. Acceptance criteria

Add these checks under G18 and G30. Do not weaken existing gates.

| ID | Mandatory criterion |
|---|---|
| RL01 | Interactive workspaces are not unnecessarily restricted to 1,200 px. |
| RL02 | Instructional prose retains a readable line length. |
| RL03 | All supported viewport dimensions have a functional layout. |
| RL04 | Portrait and landscape orientations remain usable. |
| RL05 | No unintended page-level horizontal overflow occurs. |
| RL06 | Navigation does not obscure essential content. |
| RL07 | Workspace panels remain usable after resizing. |
| RL08 | Mathematical diagrams retain semantics during layout changes. |
| RL09 | Code and learner state survive viewport changes. |
| RL10 | Animation state remains valid after resizing. |
| RL11 | Touch and keyboard interactions remain functional. |
| RL12 | English and Spanish layouts remain usable without clipping. |
| RL13 | Dark and light themes maintain accessible contrast. |
| RL14 | Reduced-motion alternatives remain functional. |
| RL15 | Hosted and offline layouts remain equivalent in supported functionality. |
| RL16 | Existing regression tests pass without weakened criteria. |

## 14. Automated layout verification

Use Playwright or the existing browser-test infrastructure. Verify document and viewport dimensions, unintended horizontal overflow, clipping, panel dimensions, control visibility, keyboard accessibility, layout persistence, orientation changes and state preservation.

For RL01, measure actual workspace bounds at 1920 and 2560 CSS pixels. Demonstrate that an applicable wide interactive activity expands beyond the previous global cap when sufficient content exists. Do not impose this requirement on reading-only pages or use meaningless filler to satisfy it.

For RL05, check document scroll width against viewport width, with a documented tolerance for rounding; separately test local editor and diagram overflow. Exercise actual controls, not only DOM presence. Test state before and after a resize. Capture screenshots for visual regression and inspect them manually. Automated dimension checks alone do not establish visual quality or instructional usability.

## 15. Required deliverables

Produce updated responsive layout components, design tokens, reusable adaptive workspace components, documentation, automated browser tests, screenshots for the viewport matrix, before-and-after desktop comparisons and updated acceptance-gate evidence.

Store the verification report at `docs/RESPONSIVE-LAYOUT-AUDIT.md`.

Include exact tested commit and tree hashes, browser versions, test commands, exit codes, passed/failed/skipped counts, screenshot paths, manual inspection results, and a PASS/FAIL/BLOCKED/NOT RUN result for each criterion. Distinguish repository evidence, executed tests and physical-device observations. No unexecuted check may receive PASS.

## 16. Implementation restrictions

Do not redesign unrelated components, replace the established visual identity, introduce paid dependencies or services, remove functionality, reduce curriculum scope, weaken acceptance criteria, introduce mandatory network dependencies or claim physical-device compatibility based solely on browser emulation.

Preserve AMD-001 through AMD-011, including the optional ungraded Excel extension and offline requirements. Preserve independence of competing implementations. Use only the authorized repository and workspace. Do not push, merge, publish or deploy without existing or explicit owner authorization.

## 17. Implementation sequence

1. Inspect the current repository, canonical specifications, existing ADRs and responsive components. Record the exact baseline commit and tree.
2. Run the existing build and regression suite. Reproduce the desktop width limitation and capture baseline screenshots.
3. Separate reading-width constraints from shell and interactive-workspace constraints. Reuse existing components and tokens.
4. Implement the responsive modes, panel controls and state-preserving orientation behavior.
5. Integrate implemented diagram, code, animation and assessment components. Record missing dependencies or features as blocked; do not replace real functionality with mock demonstrations.
6. Execute the viewport and interaction matrices. Inspect screenshots and repair defects.
7. Run full regression tests and hosted/offline builds. Update documentation, gate evidence and the audit handoff.
8. Deliver the verified implementation and report. If authorized, deploy and verify the exact deployed revision. Otherwise prepare deployment instructions and report the authorization dependency.

## 18. Completion rule

This task is complete only when all applicable responsive-layout criteria pass with reproducible evidence. Missing core functionality remains a project-level blocker; do not treat a responsive shell as proof that future laboratories work. Report all failed, blocked or unverified criteria explicitly. Do not claim course release-candidate status based on this refinement alone.
