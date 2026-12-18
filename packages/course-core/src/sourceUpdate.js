// @ts-check
/**
 * Source update report. Pure: the data comes in, the markdown goes out.
 *
 * A new stable TypeScript release, or a changed source snapshot, tells a maintainer that the
 * corpus needs work (AMD-002 §8, AMD-001 VER-009). This module turns the local facts into the
 * ordered checklist: which features the release can touch, which lessons use them, whether a
 * TypeScript source record exists at all.
 *
 * It cannot fetch, compare or review anything. It writes no file and never claims a step is done.
 *
 * Plain JavaScript on purpose, with no import of its own: the maintenance script and the tests
 * load this exact file, and Node needs no type-stripping flag for it. Type checking comes from
 * the JSDoc types below and `checkJs`.
 */

/**
 * @typedef {object} SourceUpdateFeature
 * @property {string} id
 * @property {string} feature
 * @property {string} introducedIn
 * @property {string | null} chapter
 * @property {string} status
 */

/**
 * @typedef {object} SourceUpdateLesson
 * @property {string} id
 * @property {string} minimum
 * @property {string[]} features
 * @property {string} compatibility
 */

/**
 * @typedef {object} SourceUpdateSource
 * @property {string} id
 * @property {string} title
 * @property {string} publisher
 * @property {string} version
 * @property {string[]} concepts
 */

/**
 * @typedef {object} SourceUpdateInput
 * @property {string} currentVersion `version.json` `targetVersion`: the compiler the course teaches today.
 * @property {string} nextVersion The stable release that triggered the report.
 * @property {string} generatedAt ISO timestamp, passed in, so the output is reproducible.
 * @property {SourceUpdateFeature[]} features
 * @property {SourceUpdateLesson[]} lessons
 * @property {SourceUpdateSource[]} sources
 */

/**
 * @typedef {object} SourceUpdateReport
 * @property {string} markdown The whole checklist, ready to write to `docs/version-reports/`.
 * @property {boolean} isUpgrade True when `nextVersion` is newer than `currentVersion`.
 * @property {string[]} affectedFeatures Feature ids that are new in this release, or already in use.
 * @property {string[]} affectedLessons Lesson ids that use an affected feature.
 * @property {string[]} typescriptSources Manifest records that hold TypeScript material.
 * @property {boolean} needsCorpusRecord True when the manifest has no TypeScript record.
 * @property {string[]} steps The ordered steps, one line each.
 */

/**
 * Numeric semantic version comparison, the same rule as `compareVersions` in `version.ts`.
 * Kept here so this module imports nothing: `version.ts` is TypeScript, and the script must load
 * this file on Node without a flag. `sourceUpdate.test.ts` checks that both agree.
 *
 * @param {string} a
 * @param {string} b
 * @returns {number}
 */
function compareVersions(a, b) {
  const left = a.split('.').map((part) => Number.parseInt(part, 10));
  const right = b.split('.').map((part) => Number.parseInt(part, 10));
  for (let index = 0; index < 3; index += 1) {
    const x = Number.isFinite(left[index]) ? (left[index] ?? 0) : 0;
    const y = Number.isFinite(right[index]) ? (right[index] ?? 0) : 0;
    if (x !== y) return x < y ? -1 : 1;
  }
  return 0;
}

/**
 * The steps a maintainer must finish. None of them is done by this module.
 *
 * @param {string} nextVersion
 * @returns {string[]}
 */
export function sourceUpdateSteps(nextVersion) {
  return [
    'Record the evidence. Add the official release notes, each changed documentation page and the relevant official test file to `sources/manifest.json` as records with a snapshot, a SHA-256 and a licence notice, then run `npm run sources:fetch -- --write`.',
    'Compare the corpus. Read the new records against the old ones and list every claim that moved, changed or vanished.',
    'Identify the affected items. Start from the features and the lessons in this report, then add what the comparison found.',
    "Update both languages. English and Spanish text, the feature inventory, the compiler options and each lesson's `version.minimum`.",
    `Run the mechanical upgrade and the whole suite. \`npm run typescript:upgrade -- ${nextVersion}\` moves the pins and runs the four checks; then run \`npm run validate:provenance\` and \`npm run sources:fetch\`.`,
    'Write the compatibility report, then update `version.json`, `CHANGELOG.md`, the gates and the open items with the run and the evidence.',
    'Keep the old snapshots and the old manifest records. Do not rewrite what a past attempt cited.',
    'Get owner approval before any publish. A green build is not an approval.',
  ];
}

/**
 * @param {SourceUpdateSource} source
 * @returns {boolean}
 */
const isTypeScriptSource = (source) =>
  /^SRC-TS-/i.test(source.id) ||
  /typescript/i.test(source.title) ||
  /typescript/i.test(source.publisher) ||
  /typescript/i.test(source.version);

/**
 * @param {SourceUpdateInput} input
 * @returns {SourceUpdateReport}
 */
export function buildSourceUpdateReport(input) {
  const isUpgrade = compareVersions(input.nextVersion, input.currentVersion) > 0;

  const affectedFeatures = input.features
    .filter(
      (feature) =>
        compareVersions(feature.introducedIn, input.currentVersion) > 0 || feature.status === 'used',
    )
    .map((feature) => feature.id);

  const affectedLessons = input.lessons
    .filter((lesson) => lesson.features.some((id) => affectedFeatures.includes(id)))
    .map((lesson) => lesson.id);

  const typescriptSources = input.sources.filter(isTypeScriptSource).map((source) => source.id);
  const needsCorpusRecord = typescriptSources.length === 0;
  const steps = sourceUpdateSteps(input.nextVersion);

  /** @type {string[]} */
  const lines = [];
  lines.push(`# Source update for TypeScript ${input.nextVersion}`);
  lines.push('');
  lines.push(
    `Generated by \`npm run sources:update -- ${input.nextVersion}\` on ${input.generatedAt}. The course teaches ${input.currentVersion}.`,
  );
  lines.push('');
  if (isUpgrade) {
    lines.push(
      `${input.nextVersion} is newer than ${input.currentVersion}. Treat it as an upgrade candidate until the steps below are done.`,
    );
  } else {
    lines.push(
      `${input.nextVersion} is not newer than ${input.currentVersion}. Re-run the report with the release that moved, or read this as a corpus check.`,
    );
  }
  lines.push('');
  lines.push('This file is a checklist. Tick a box only when the step is done and its evidence exists.');
  lines.push('');
  lines.push('## Steps');
  lines.push('');
  for (const [index, step] of steps.entries()) {
    lines.push(`- [ ] ${index + 1}. ${step}`);
  }

  lines.push('');
  lines.push('## TypeScript source records');
  lines.push('');
  if (needsCorpusRecord) {
    lines.push(
      'None. `sources/manifest.json` holds no TypeScript record, so there is no corpus to compare and no release evidence to cite. Add the release notes, each changed documentation page and the relevant official test file before a lesson claim names them (AMD-002).',
    );
  } else {
    lines.push(`The manifest names ${typescriptSources.length}: ${typescriptSources.join(', ')}.`);
    lines.push('');
    lines.push('Read each one, then decide whether the release changes it.');
  }

  lines.push('');
  lines.push('## Features the release can touch');
  lines.push('');
  if (affectedFeatures.length === 0) {
    lines.push(
      'None. No inventory feature is new in this release, and none is in use yet. A release can still change a documented rule, so step 2 stays.',
    );
  } else {
    lines.push('| Feature | Introduced | Chapter | Status |');
    lines.push('|---|---|---|---|');
    for (const feature of input.features) {
      if (!affectedFeatures.includes(feature.id)) continue;
      lines.push(
        `| ${feature.feature} (\`${feature.id}\`) | ${feature.introducedIn} | ${feature.chapter ?? 'not assigned'} | ${feature.status} |`,
      );
    }
  }

  lines.push('');
  lines.push('## Lessons that use those features');
  lines.push('');
  if (affectedLessons.length === 0) {
    lines.push(
      'None. No lesson lists one of the features above, so no lesson text needs a bilingual rewrite at this step. Check the shell lessons for a rule the release restates.',
    );
  } else {
    for (const id of affectedLessons) {
      const lesson = input.lessons.find((item) => item.id === id);
      if (!lesson) continue;
      lines.push(
        `- \`${id}\`: minimum ${lesson.minimum}, compatibility ${lesson.compatibility}, features ${lesson.features.join(', ')}`,
      );
    }
  }

  lines.push('');
  lines.push('## What this command did not do');
  lines.push('');
  lines.push('- It read local files only. No network call, no download, no hash change.');
  lines.push('- It edited no lesson, no feature inventory, no `version.json` and no manifest.');
  lines.push('- It published nothing. Only the owner approves a publish.');
  lines.push('');
  lines.push('## If a snapshot triggered this instead');
  lines.push('');
  lines.push(
    'The monitor fails on a changed or missing snapshot too. Read the log, then decide which side is right: if the stored bytes moved, restore them from the recorded `snapshotUrl`; if the record is stale, run `npm run sources:fetch -- --write` and record why in the commit message. Then run `npm run validate:provenance`. The runbook is `docs/SOURCE-UPDATE.md`.',
  );
  lines.push('');

  return {
    markdown: lines.join('\n'),
    isUpgrade,
    affectedFeatures,
    affectedLessons,
    typescriptSources,
    needsCorpusRecord,
    steps,
  };
}
