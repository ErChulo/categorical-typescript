import { describe, expect, it } from 'vitest';
import {
  compareVersions,
  deriveVersionStatus,
  versionManifestSchema,
  type VersionManifest,
} from './version.ts';

const manifest: VersionManifest = {
  schemaVersion: 1,
  applicationVersion: '0.1.0',
  curriculumVersion: '0.1.0',
  targetVersion: '5.9.3',
  compilerVersion: '5.9.3',
  latestKnownVersion: '5.9.3',
  verifiedAt: '2026-12-10T12:00:00.000Z',
  verifiedAgainst: 'https://registry.npmjs.org/typescript',
  nodeVersion: '>=22.11.0',
  ecmaTarget: 'ES2022',
  releaseNotesUrl: 'https://devblogs.microsoft.com/typescript/',
  featuresFile: 'docs/typescript-features.json',
  freshnessDays: 30,
};

describe('compareVersions', () => {
  it('orders numeric segments, not strings', () => {
    expect(compareVersions('5.10.0', '5.9.3')).toBe(1);
    expect(compareVersions('5.9.3', '5.10.0')).toBe(-1);
  });

  it('reports equal versions as equal', () => {
    expect(compareVersions('5.9.3', '5.9.3')).toBe(0);
  });

  it('treats a missing segment as zero', () => {
    expect(compareVersions('5.9', '5.9.0')).toBe(0);
  });
});

describe('deriveVersionStatus', () => {
  const now = '2026-12-10T13:00:00.000Z';

  it('is up to date when everything agrees and the check is fresh', () => {
    expect(deriveVersionStatus({ manifest, now, offline: false })).toBe('UP_TO_DATE');
  });

  it('reports a compiler mismatch first', () => {
    expect(
      deriveVersionStatus({
        manifest: { ...manifest, compilerVersion: '5.9.2' },
        now,
        offline: true,
      }),
    ).toBe('MISMATCH');
  });

  it('never claims currency in an offline build', () => {
    expect(deriveVersionStatus({ manifest, now, offline: true })).toBe('OFFLINE');
  });

  it('reports a newer stable release', () => {
    expect(
      deriveVersionStatus({ manifest: { ...manifest, latestKnownVersion: '5.10.0' }, now, offline: false }),
    ).toBe('UPDATE_AVAILABLE');
  });

  it('asks for a new check when the verification is old', () => {
    expect(deriveVersionStatus({ manifest, now: '2027-02-01T00:00:00.000Z', offline: false })).toBe(
      'VERIFICATION_REQUIRED',
    );
  });

  it('asks for a new check when a timestamp cannot be read', () => {
    expect(
      deriveVersionStatus({ manifest: { ...manifest, verifiedAt: 'not-a-date' }, now, offline: false }),
    ).toBe('VERIFICATION_REQUIRED');
  });
});

describe('versionManifestSchema', () => {
  it('accepts the manifest fields', () => {
    expect(versionManifestSchema.safeParse(manifest).success).toBe(true);
  });

  it('rejects a prerelease target', () => {
    expect(versionManifestSchema.safeParse({ ...manifest, targetVersion: '6.0.0-beta' }).success).toBe(
      false,
    );
  });

  it('rejects an unknown field, so a typo fails loudly', () => {
    expect(versionManifestSchema.safeParse({ ...manifest, extra: true }).success).toBe(false);
  });
});
