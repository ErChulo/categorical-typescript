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
const read = (path) => readFileSync(new URL(path, root), 'utf8');
const readJson = (path) => JSON.parse(read(path));

const problems = [];
const check = (ok, message) => {
  if (!ok) problems.push(message);
};

const manifest = readJson('version.json');
const installed = readJson('node_modules/typescript/package.json').version;
const rootPackage = readJson('package.json');
const corePackage = readJson('packages/course-core/package.json');
const webPackage = readJson('apps/web/package.json');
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

const embedded = readJson('node_modules/@typescript/typescript-wasip1-wasm/package.json').version;
check(
  embedded === manifest.compilerVersion,
  `The WebAssembly compiler is ${embedded}, but version.json records compilerVersion ${manifest.compilerVersion}.`,
);

const pins = [
  ['package.json', rootPackage.devDependencies?.typescript],
  ['packages/course-core/package.json', corePackage.devDependencies?.typescript],
  ['apps/web/package.json', webPackage.devDependencies?.typescript],
  // The compiler that runs in the page (ADR 0030) is the same release as the installed one.
  ['apps/web/package.json (WebAssembly)', webPackage.devDependencies?.['@typescript/typescript-wasip1-wasm']],
];

for (const [file, pin] of pins) {
  check(pin === manifest.targetVersion, `${file}: typescript must be pinned to ${manifest.targetVersion}, found ${pin}.`);
  check(
    typeof pin === 'string' && !/^[\^~*]|latest/.test(pin),
    `${file}: typescript pin must be exact, found ${pin}.`,
  );
}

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
