/**
 * Version manifest rules. Pure: no clock, no registry, no file system.
 *
 * The manifest is `version.json` at the repository root. The build check
 * (`scripts/verify-version.mjs`) compares it with the installed compiler and
 * the three package pins. The app reads it to show the version panel.
 */

import { z } from 'zod';

export const VERSION_SCHEMA_VERSION = 1;

const semver = /^\d+\.\d+\.\d+$/;
const versionSchema = z
  .string()
  .regex(semver, 'Use a semantic version, for example 5.9.3.');
const isoUtc = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z$/, 'Use an ISO timestamp in UTC.');

export const versionManifestSchema = z
  .object({
    schemaVersion: z.literal(VERSION_SCHEMA_VERSION),
    applicationVersion: versionSchema,
    curriculumVersion: versionSchema,
    targetVersion: versionSchema,
    /** Must match the installed compiler; the build check enforces it. */
    compilerVersion: versionSchema,
    latestKnownVersion: versionSchema,
    verifiedAt: isoUtc,
    verifiedAgainst: z.string().url(),
    nodeVersion: z.string().min(1),
    ecmaTarget: z.string().min(1),
    releaseNotesUrl: z.string().url(),
    featuresFile: z.string().min(1),
    /** A verification older than this many days needs a fresh check. */
    freshnessDays: z.number().int().positive(),
  })
  .strict();

export type VersionManifest = z.infer<typeof versionManifestSchema>;

export const VERSION_STATUSES = [
  'UP_TO_DATE',
  'UPDATE_AVAILABLE',
  'VERIFICATION_REQUIRED',
  'OFFLINE',
  'MISMATCH',
] as const;

export type VersionStatus = (typeof VERSION_STATUSES)[number];

/** Numeric semantic version comparison. Prereleases are not allowed in the manifest. */
export function compareVersions(a: string, b: string): number {
  const left = a.split('.').map((part) => Number.parseInt(part, 10));
  const right = b.split('.').map((part) => Number.parseInt(part, 10));
  for (let index = 0; index < 3; index += 1) {
    const x = Number.isFinite(left[index]) ? (left[index] as number) : 0;
    const y = Number.isFinite(right[index]) ? (right[index] as number) : 0;
    if (x !== y) return x < y ? -1 : 1;
  }
  return 0;
}

const DAY_MS = 86_400_000;

/**
 * The status tells the learner what the bundled metadata means:
 * a compiler disagreement is a defect, an offline build cannot claim currency,
 * a newer stable release is pending, and old verification needs a new check.
 */
export function deriveVersionStatus(input: {
  readonly manifest: VersionManifest;
  readonly now: string;
  readonly offline: boolean;
}): VersionStatus {
  const { manifest } = input;

  if (manifest.compilerVersion !== manifest.targetVersion) return 'MISMATCH';
  if (input.offline) return 'OFFLINE';
  if (compareVersions(manifest.latestKnownVersion, manifest.targetVersion) > 0) {
    return 'UPDATE_AVAILABLE';
  }

  const now = Date.parse(input.now);
  const verified = Date.parse(manifest.verifiedAt);
  if (!Number.isFinite(now) || !Number.isFinite(verified)) return 'VERIFICATION_REQUIRED';
  if (now - verified > manifest.freshnessDays * DAY_MS) return 'VERIFICATION_REQUIRED';

  return 'UP_TO_DATE';
}
