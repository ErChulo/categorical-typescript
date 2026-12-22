/**
 * Shared timeout budgets for the browser specs, in milliseconds. Specs that run tests with the
 * same cost use the same constant, so Firefox and WebKit allowances stay consistent. Firefox
 * and WebKit need more time than the 30-second Playwright default on some flows.
 */

// Per-test budgets.
export const HARNESS_SWEEP_TIMEOUT_MS = 1_200_000; // 61 lessons in both languages, one fresh page each
export const CAPSTONE_AND_OFFLINE_TIMEOUT_MS = 360_000; // C01 to C06 capstone pilots, and the hosted-vs-offline layout comparison
export const LONG_SWEEP_TIMEOUT_MS = 300_000; // optional capstone pilots D01 to D06, and every route at one viewport
export const CONTRAST_AUDIT_TIMEOUT_MS = 240_000; // contrast audit across both themes, both languages and ten routes
export const DOM_AND_OFFLINE_TIMEOUT_MS = 180_000; // accessibility DOM audit, and the offline navigation and draft persistence check
export const EXTENDED_FLOW_TIMEOUT_MS = 150_000; // resize state checks and the reduced-motion route sweep
export const MULTI_STEP_FLOW_TIMEOUT_MS = 120_000; // reviewed assessments, layout and panel flows, and mobile text fit
export const MEDIUM_FLOW_TIMEOUT_MS = 90_000; // forged record checks, M14 dashboard, and M13 details fit at 320 px
export const SHORT_FLOW_TIMEOUT_MS = 60_000; // Sources panel and the fresh M13 assessment

// Assertion and navigation budgets.
export const PAGE_READY_TIMEOUT_MS = 15_000; // route main content, loading placeholder and Sources heading
export const PLAYBACK_STEP_TIMEOUT_MS = 4_000; // composition playback reaches the next trace step

// Fixed waits. The app saves form edits after a 600 ms delay, so the four autosave waits add
// margin over that delay for different field groups.
export const FORM_AUTOSAVE_WAIT_MS = 1100; // let form inputs and attempt resets autosave
export const NOTES_AUTOSAVE_WAIT_MS = 1000; // let evidence notes autosave
export const DRAFT_AUTOSAVE_WAIT_MS = 800; // let draft notes autosave before reload
export const CLEARED_NOTES_WAIT_MS = 700; // let cleared notes autosave
export const PLAYBACK_TICK_WAIT_MS = 250; // let the playing composition advance one step
export const RENDER_SETTLE_WAIT_MS = 40; // let fonts, disclosures or a route settle
export const THEME_SETTLE_WAIT_MS = 30; // let a theme change paint
