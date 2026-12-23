/**
 * Field definitions for `docs/typescript-features.json`.
 *
 * Each table defines its fields once: name, kind and requiredness. The kind drives both the
 * compile-time value type and the runtime check, so a field change keeps the types, key lists
 * and validation together. The runtime key lists and the `FeatureInventory` and `FeatureEntry`
 * types come from the same tables.
 *
 * The module has no imports and reads no files. `scripts/check-features.mjs` uses the tables,
 * and `scripts/check-features.test.mjs` runs the check script against temporary fixtures.
 */

/**
 * @typedef {'schema-version' | 'string' | 'https-url' | 'features'
 *   | 'id' | 'version' | 'chapter' | 'string-list' | 'boolean' | 'status'} FieldKind
 */

export const FEATURE_STATUSES = /** @type {const} */ (['planned', 'used', 'excluded']);
/** @typedef {typeof FEATURE_STATUSES[number]} FeatureStatus */

/**
 * The value type for a field kind.
 *
 * @template {FieldKind} Kind
 * @typedef {Kind extends 'schema-version'
 *   ? number
 *   : Kind extends 'boolean'
 *     ? boolean
 *     : Kind extends 'chapter'
 *       ? string | null
 *       : Kind extends 'string-list'
 *         ? readonly string[]
 *         : Kind extends 'status'
 *           ? FeatureStatus
 *           : Kind extends 'features'
 *             ? readonly FeatureEntry[]
 *             : string} FieldValue
 */

/**
 * @typedef {{
 *   readonly name: string,
 *   readonly kind: FieldKind,
 *   readonly required: boolean,
 * }} FieldDescriptor
 */

/**
 * @template {readonly FieldDescriptor[]} Fields
 * @typedef {Extract<Fields[number], { readonly required: true }>['name']} RequiredFieldName
 */

/**
 * @template {readonly FieldDescriptor[]} Fields
 * @typedef {Exclude<Fields[number]['name'], RequiredFieldName<Fields>>} OptionalFieldName
 */

/**
 * @template {readonly FieldDescriptor[]} Fields
 * @template {Fields[number]['name']} Name
 * @typedef {FieldValue<Extract<Fields[number], { readonly name: Name }>['kind']>} ValueOfField
 */

/**
 * Build the object type for a field table. Required fields stay required and optional fields
 * stay optional, so the type matches the table.
 *
 * @template {readonly FieldDescriptor[]} Fields
 * @typedef {{
 *   readonly [K in RequiredFieldName<Fields>]: ValueOfField<Fields, K>
 * } & {
 *   readonly [K in OptionalFieldName<Fields>]?: ValueOfField<Fields, K>
 * }} FieldsObject
 */

export const INVENTORY_FIELDS = /** @type {const} */ ([
  { name: 'schemaVersion', kind: 'schema-version', required: true },
  { name: 'typescript', kind: 'string', required: true },
  { name: 'verifiedWith', kind: 'string', required: true },
  { name: 'updatedAt', kind: 'string', required: true },
  { name: 'releaseNotesUrl', kind: 'https-url', required: true },
  { name: 'notes', kind: 'string', required: true },
  { name: 'features', kind: 'features', required: true },
]);

export const FEATURE_FIELDS = /** @type {const} */ ([
  { name: 'id', kind: 'id', required: true },
  { name: 'feature', kind: 'string', required: true },
  { name: 'introducedIn', kind: 'version', required: true },
  { name: 'chapter', kind: 'chapter', required: true },
  { name: 'prerequisites', kind: 'string-list', required: true },
  { name: 'examples', kind: 'string-list', required: true },
  { name: 'tests', kind: 'string-list', required: true },
  { name: 'en', kind: 'boolean', required: true },
  { name: 'es', kind: 'boolean', required: true },
  { name: 'status', kind: 'status', required: true },
  { name: 'note', kind: 'string', required: false },
  { name: 'exclusion', kind: 'string', required: false },
]);

/** @typedef {typeof INVENTORY_FIELDS[number]['name']} InventoryFieldName */
/** @typedef {typeof FEATURE_FIELDS[number]['name']} FeatureFieldName */
/** @typedef {RequiredFieldName<typeof FEATURE_FIELDS>} RequiredFeatureFieldName */
/** @typedef {OptionalFieldName<typeof FEATURE_FIELDS>} OptionalFeatureFieldName */
/** @typedef {Extract<typeof FEATURE_FIELDS[number], { readonly kind: 'status' }>['name']} StatusFieldName */

// The closed status list needs a field with the status kind.
/** @type {StatusFieldName extends never ? never : true} */
const statusFieldPresent = true;

/** @typedef {FieldsObject<typeof FEATURE_FIELDS>} FeatureEntry */
/** @typedef {FieldsObject<typeof INVENTORY_FIELDS>} FeatureInventory */

/** @type {readonly InventoryFieldName[]} */
export const INVENTORY_KEYS = INVENTORY_FIELDS.map((field) => field.name);
/** @type {readonly FeatureFieldName[]} */
export const FEATURE_KEYS = FEATURE_FIELDS.map((field) => field.name);
/** @type {readonly RequiredFeatureFieldName[]} */
export const REQUIRED_FEATURE_KEYS = FEATURE_FIELDS.filter((field) => field.required).map(
  (field) => field.name,
);
