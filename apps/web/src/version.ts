import manifestJson from '../../../version.json';
import { deriveVersionStatus, versionManifestSchema, type VersionStatus } from '@ct/course-core';

/** One manifest for the whole repository. The build check keeps it honest. */
export const VERSION = versionManifestSchema.parse(manifestJson);

/** The single-file build carries bundled metadata; it cannot claim live currency. */
export const OFFLINE_BUILD = import.meta.env.MODE === 'offline';

export function currentVersionStatus(now: string): VersionStatus {
  return deriveVersionStatus({ manifest: VERSION, now, offline: OFFLINE_BUILD });
}
