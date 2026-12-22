#!/usr/bin/env node
/**
 * Build-time version agreement check.
 *
 * Fails when the version manifest, the installed compiler, the three package
 * pins, the TypeScript target of tsconfig and the application version disagree.
 * Runs before every hosted and offline build.
 */

import { readFileSync } from 'node:fs';

const root = new URL('..', import.meta.url);
// Shapes come from the JSON files, so a renamed field fails the typecheck.
/** @typedef {typeof import('../version.json')} VersionJson */
/** @typedef {import('../packages/course-core/src/version.ts').VersionManifest} VersionManifest */
/** @typedef {typeof import('../docs/typescript-features.json')} FeaturesJson */
/** @typedef {typeof import('../node_modules/typescript/package.json')} InstalledPackageJson */
/** @typedef {typeof import('../package.json')} RootPackageJson */
/** @typedef {typeof import('../packages/course-core/package.json')} CorePackageJson */
/** @typedef {typeof import('../apps/web/package.json')} WebPackageJson */
/** @typedef {typeof import('../tsconfig.base.json')} BaseConfigJson */
/**
 * @param {string} path
 * @returns {string}
 */
const read = (path) => readFileSync(new URL(path, root), 'utf8');
/**
 * @template T
 * @param {string} path
 * @returns {T}
 */
const readJson = (path) => JSON.parse(read(path));

// Compile-time guard: a renamed version.json key fails the typecheck.
/** @type {Exclude<keyof VersionJson, keyof VersionManifest> extends never ? true : never} */
const versionKeysMatch = true;

/** @type {string[]} */
const problems = [];
/**
 * @param {unknown} ok
 * @param {string} message
 */
const check = (ok, message) => {
  if (!ok) problems.push(message);
};

/** @type {VersionJson} */
const manifest = readJson('version.json');
/** @type {InstalledPackageJson} */
const installedPackage = readJson('node_modules/typescript/package.json');
const installed = installedPackage.version;
/** @type {RootPackageJson} */
const rootPackage = readJson('package.json');
/** @type {CorePackageJson} */
const corePackage = readJson('packages/course-core/package.json');
/** @type {WebPackageJson} */
const webPackage = readJson('apps/web/package.json');
/** @type {BaseConfigJson} */
const baseConfig = readJson('tsconfig.base.json');

check(manifest.schemaVersion === 1, 'version.json: schemaVersion must be 1.');
check(
  /^\d+\.\d+\.\d+$/.test(String(manifest.targetVersion)),
  'version.json: targetVersion must be an exact semantic version.',
);
check(
  manifest.applicationVersion === rootPackage.version,
  `version.json: applicationVersion ${manifest.applicationVersion} does not match package.json ${rootPackage.version}.`,
);
check(
  manifest.compilerVersion === manifest.targetVersion,
  `version.json: compilerVersion ${manifest.compilerVersion} does not match targetVersion ${manifest.targetVersion}.`,
);
check(
  installed === manifest.compilerVersion,
  `Installed TypeScript is ${installed}, but version.json records compilerVersion ${manifest.compilerVersion}. Run npm ci or update version.json.`,
);

/** @type {Array<[string, string | undefined]>} */
const pins = [
  ['package.json', rootPackage.devDependencies?.typescript],
  ['packages/course-core/package.json', corePackage.devDependencies?.typescript],
  ['apps/web/package.json', webPackage.devDependencies?.typescript],
];

for (const [file, pin] of pins) {
  check(pin === manifest.targetVersion, `${file}: typescript must be pinned to ${manifest.targetVersion}, found ${pin}.`);
  check(
    typeof pin === 'string' && !/^[\^~*]|latest/.test(pin),
    `${file}: typescript pin must be exact, found ${pin}.`,
  );
}

/** @type {FeaturesJson} */
let features;
try {
  features = readJson(manifest.featuresFile);
  check(
    features.typescript === manifest.targetVersion,
    `${manifest.featuresFile}: typescript ${features.typescript} does not match targetVersion ${manifest.targetVersion}.`,
  );
  check(
    Array.isArray(features.features) && features.features.length > 0,
    `${manifest.featuresFile}: needs a non-empty features array.`,
  );
  for (const feature of features.features ?? []) {
    check(typeof feature.id === 'string' && feature.id.length > 0, `${manifest.featuresFile}: every feature needs an id.`);
    check(
      /^\d+\.\d+(\.\d+)?$/.test(String(feature.introducedIn)),
      `${manifest.featuresFile}: feature ${feature.id} needs introducedIn as a version.`,
    );
    check(
      ['planned', 'used', 'excluded'].includes(feature.status),
      `${manifest.featuresFile}: feature ${feature.id} has status ${feature.status}.`,
    );
    check(
      typeof feature.en === 'boolean' && typeof feature.es === 'boolean',
      `${manifest.featuresFile}: feature ${feature.id} must state en and es.`,
    );
    check(
      feature.status !== 'excluded' || typeof feature.exclusion === 'string',
      `${manifest.featuresFile}: excluded feature ${feature.id} needs a reason.`,
    );
  }
} catch (error) {
  problems.push(`${manifest.featuresFile}: cannot be read (${error instanceof Error ? error.message : String(error)}).`);
}

const tsconfigTarget = String(baseConfig.compilerOptions?.target ?? '').toLowerCase();
check(
  tsconfigTarget === String(manifest.ecmaTarget).toLowerCase(),
  `tsconfig.base.json: target ${baseConfig.compilerOptions?.target} does not match version.json ecmaTarget ${manifest.ecmaTarget}.`,
);

if (problems.length > 0) {
  console.error('Version check failed:');
  for (const problem of problems) console.error(`- ${problem}`);
  process.exit(1);
}

console.log(
  `Version check passed: application ${manifest.applicationVersion}, curriculum ${manifest.curriculumVersion}, TypeScript ${manifest.targetVersion} (installed ${installed}), ES target ${manifest.ecmaTarget}.`,
);
