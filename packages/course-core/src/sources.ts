/**
 * Source manifest, schema 1.
 *
 * The manifest is development-side data (`sources/manifest.json`). The app reads it to show
 * the Sources panel, so the rules that `scripts/validate-provenance.mjs` applies at build time
 * also run when the page starts. Pure: no browser, no file system, no clock.
 *
 * The bytes of each snapshot stay in the repository. The panel shows the record and the short
 * excerpt only, so it needs no network.
 */

export const SOURCE_MANIFEST_SCHEMA_VERSION = 1;
export const SOURCE_EXCERPT_LIMIT = 1200;

export const SOURCE_VIA = ['official-site', 'web-archive'] as const;
export const REDISTRIBUTION = ['permitted-with-notice', 'restricted', 'unknown'] as const;

export type SourceVia = (typeof SOURCE_VIA)[number];
export type Redistribution = (typeof REDISTRIBUTION)[number];

export interface SourceLicense {
  readonly id: string;
  readonly name: string;
  readonly url: string;
  readonly redistribution: Redistribution;
  /** Path of the stored licence text. */
  readonly evidence: string;
  readonly sha256: string;
}

export interface SourceRecord {
  readonly id: string;
  readonly publisher: string;
  readonly title: string;
  readonly version: string;
  readonly url: string;
  readonly section: string;
  readonly anchor: string;
  /** `wayback-<timestamp>` for an archive copy, `null` for the live page. */
  readonly revision: string | null;
  readonly retrievedAt: string;
  readonly via: SourceVia;
  readonly snapshotUrl: string;
  readonly snapshot: string;
  readonly sha256: string;
  readonly method: string;
  readonly license: string;
  readonly attribution: string;
  readonly concepts: readonly string[];
  readonly excerpt: string;
}

export interface SourceManifest {
  readonly schemaVersion: number;
  readonly updatedAt: string;
  readonly note: string;
  readonly licenses: readonly SourceLicense[];
  readonly sources: readonly SourceRecord[];
}

export interface SourceManifestResult {
  /** `null` when any problem exists, so a caller cannot show half-checked data. */
  readonly manifest: SourceManifest | null;
  readonly problems: readonly string[];
}

export interface SourceDocumentGroup {
  readonly title: string;
  readonly version: string;
  readonly publisher: string;
  readonly sources: readonly SourceRecord[];
}

const isNonEmpty = (value: unknown): value is string =>
  typeof value === 'string' && value.trim() !== '';

const isHttps = (value: unknown): value is string =>
  typeof value === 'string' && /^https:\/\//.test(value);

const isDate = (value: unknown): value is string =>
  typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value);

const isHash = (value: unknown): value is string =>
  typeof value === 'string' && /^[0-9a-f]{64}$/.test(value);

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/**
 * Check a manifest and return it typed. Every problem names the record, so a maintainer can
 * find it without a search. The build check stays the gate; this is the same rule set for the
 * page, so a broken file fails visibly instead of rendering a partial list.
 */
export function parseSourceManifest(value: unknown): SourceManifestResult {
  const problems: string[] = [];
  const fail = (where: string, message: string): void => {
    problems.push(`${where}: ${message}`);
  };

  if (!isRecord(value)) {
    return { manifest: null, problems: ['manifest: must be an object'] };
  }

  if (value.schemaVersion !== SOURCE_MANIFEST_SCHEMA_VERSION) {
    fail('manifest', `schemaVersion must be ${SOURCE_MANIFEST_SCHEMA_VERSION}`);
  }
  for (const field of ['updatedAt', 'note'] as const) {
    if (!isNonEmpty(value[field])) fail('manifest', `${field} is required`);
  }

  const licenseIds = new Set<string>();
  const rawLicenses = Array.isArray(value.licenses) ? value.licenses : [];
  if (rawLicenses.length === 0) fail('manifest', 'licenses must be a non-empty array');

  for (const [index, raw] of rawLicenses.entries()) {
    const where = `licenses[${index}]`;
    if (!isRecord(raw)) {
      fail(where, 'must be an object');
      continue;
    }
    for (const field of ['id', 'name', 'evidence'] as const) {
      if (!isNonEmpty(raw[field])) fail(where, `${field} is required`);
    }
    if (!isHttps(raw.url)) fail(where, 'url must use https');
    if (!REDISTRIBUTION.includes(raw.redistribution as Redistribution)) {
      fail(where, `redistribution must be ${REDISTRIBUTION.join(', ')}`);
    }
    if (!isHash(raw.sha256)) fail(where, 'sha256 must be 64 hex characters');
    if (isNonEmpty(raw.id)) licenseIds.add(raw.id);
  }

  const rawSources = Array.isArray(value.sources) ? value.sources : [];
  if (rawSources.length === 0) fail('manifest', 'sources must be a non-empty array');

  const ids = new Set<string>();
  for (const [index, raw] of rawSources.entries()) {
    const id = isRecord(raw) && isNonEmpty(raw.id) ? raw.id : undefined;
    const where = `sources[${index}]${id === undefined ? '' : ` (${id})`}`;
    if (!isRecord(raw)) {
      fail(where, 'must be an object');
      continue;
    }

    const sourceId = typeof raw.id === 'string' ? raw.id : '';
    if (!/^SRC-[A-Z0-9-]+$/.test(sourceId)) fail(where, 'id must look like SRC-BASH-PROMPT');
    if (sourceId !== '') {
      if (ids.has(sourceId)) fail(where, 'id is used twice');
      ids.add(sourceId);
    }

    for (const field of [
      'publisher',
      'title',
      'section',
      'anchor',
      'snapshot',
      'method',
      'attribution',
      'excerpt',
    ] as const) {
      if (!isNonEmpty(raw[field])) fail(where, `${field} is required`);
    }
    if (!isHttps(raw.url)) fail(where, 'url must use https');
    if (!isHttps(raw.snapshotUrl)) fail(where, 'snapshotUrl must use https');
    if (!SOURCE_VIA.includes(raw.via as SourceVia)) {
      fail(where, `via must be ${SOURCE_VIA.join(' or ')}`);
    }
    if (!isDate(raw.retrievedAt)) fail(where, 'retrievedAt must look like 2026-12-10');
    if (!(raw.revision === null || /^wayback-\d{14}$/.test(raw.revision as string))) {
      fail(where, 'revision must be null or a wayback timestamp');
    }
    if (raw.via === 'web-archive' && raw.revision === null) {
      fail(where, 'a web-archive source needs its wayback revision');
    }
    if (!isNonEmpty(raw.license) || !licenseIds.has(raw.license)) {
      fail(where, `licence ${String(raw.license)} is not in licenses`);
    }
    if (!Array.isArray(raw.concepts) || raw.concepts.length === 0) {
      fail(where, 'concepts must be a non-empty array');
    }
    if (isNonEmpty(raw.excerpt) && raw.excerpt.length > SOURCE_EXCERPT_LIMIT) {
      fail(where, `excerpt is longer than ${SOURCE_EXCERPT_LIMIT} characters`);
    }
    if (!isHash(raw.sha256)) fail(where, 'sha256 must be 64 hex characters');
  }

  if (problems.length > 0) return { manifest: null, problems };
  return { manifest: value as unknown as SourceManifest, problems };
}

/** The part of a lesson reference that this module reads. */
export interface SourceRefInput {
  readonly sourceId: string;
  readonly locator: string;
  readonly supportedClaim: string;
}

export interface ResolvedSourceRef extends SourceRefInput {
  /** The manifest record, or `null` when the manifest has no such id. */
  readonly source: SourceRecord | null;
}

/**
 * Join a lesson's references to their records. A missing id stays in the list with `null`, so the
 * page can name the problem instead of hiding the claim.
 */
export function resolveSourceRefs(
  refs: readonly SourceRefInput[],
  sources: readonly SourceRecord[],
): readonly ResolvedSourceRef[] {
  const byId = new Map(sources.map((source) => [source.id, source] as const));
  return refs.map((ref) => ({ ...ref, source: byId.get(ref.sourceId) ?? null }));
}

/** Group the records by document, in manifest order. A later edition is its own group. */
export function groupSourcesByDocument(
  sources: readonly SourceRecord[],
): readonly SourceDocumentGroup[] {
  const groups = new Map<string, { title: string; version: string; publisher: string; sources: SourceRecord[] }>();

  for (const source of sources) {
    const key = `${source.title}\u0000${source.version}`;
    const group = groups.get(key);
    if (group === undefined) {
      groups.set(key, {
        title: source.title,
        version: source.version,
        publisher: source.publisher,
        sources: [source],
      });
    } else {
      group.sources.push(source);
    }
  }

  return [...groups.values()].map((group) => ({ ...group, sources: [...group.sources] }));
}
