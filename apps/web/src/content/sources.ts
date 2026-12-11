/**
 * The source manifest as the page reads it. The JSON is checked with the same rules that the
 * build check applies, so a broken record shows a problem message instead of half a list.
 * No snapshot bytes are bundled: the panel shows the record and the short excerpt only.
 */

import manifestJson from '../../../../sources/manifest.json';
import {
  groupSourcesByDocument,
  parseSourceManifest,
  type SourceDocumentGroup,
  type SourceLicense,
  type SourceRecord,
} from '@ct/course-core';

const parsed = parseSourceManifest(manifestJson);

export const SOURCE_PROBLEMS: readonly string[] = parsed.problems;
export const SOURCE_SOURCES: readonly SourceRecord[] = parsed.manifest?.sources ?? [];
export const SOURCE_LICENSES: readonly SourceLicense[] = parsed.manifest?.licenses ?? [];
export const SOURCE_GROUPS: readonly SourceDocumentGroup[] =
  parsed.manifest === null ? [] : groupSourcesByDocument(parsed.manifest.sources);

/** Metadata of the manifest as a whole, or `null` when it failed its check. */
export const SOURCE_META = parsed.manifest === null
  ? null
  : { updatedAt: parsed.manifest.updatedAt, note: parsed.manifest.note };

export function getLicense(id: string): SourceLicense | undefined {
  return SOURCE_LICENSES.find((license) => license.id === id);
}
