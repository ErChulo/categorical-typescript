/**
 * Deterministic randomness for the assignment selector (AMD-012 §5).
 *
 * The selector must produce the same assignment from the same stored inputs on every
 * supported runtime, so it cannot use `Math.random` or a clock. This module holds the
 * one random tool it needs: a 32-bit xorshift generator with published constants and
 * fixed test vectors.
 *
 * The run seed itself is created outside the pure core, from a secure source
 * (`crypto.getRandomValues`) in the browser shell. This module only derives values
 * from a seed that is already stored.
 *
 * Pure: no DOM, no clock, no storage.
 */

export const PRNG_NAME = 'xorshift32';
export const PRNG_VERSION = 1;

const FNV_OFFSET = 0x811c9dc5;
const FNV_PRIME = 0x01000193;
const ZERO_SEED_REPLACEMENT = 0x9e3779b9;

/** FNV-1a over UTF-16 code units, as a 32-bit unsigned integer. */
export function hashSeed(parts: readonly string[]): number {
  let hash = FNV_OFFSET;
  for (const part of parts) {
    for (let index = 0; index < part.length; index += 1) {
      hash ^= part.charCodeAt(index);
      hash = Math.imul(hash, FNV_PRIME) >>> 0;
    }
    // A separator keeps ['ab', 'c'] apart from ['a', 'bc'].
    hash ^= 0x1f;
    hash = Math.imul(hash, FNV_PRIME) >>> 0;
  }
  return hash === 0 ? ZERO_SEED_REPLACEMENT : hash;
}

/**
 * xorshift32 with the shifts 13, 17 and 5. A zero state would stay zero, so it is replaced.
 * The returned function gives one unsigned 32-bit value per call.
 */
export function createPrng(seed: number): () => number {
  let state = seed >>> 0;
  if (state === 0) state = ZERO_SEED_REPLACEMENT;
  return () => {
    state ^= (state << 13) >>> 0;
    state >>>= 0;
    state ^= state >>> 17;
    state ^= (state << 5) >>> 0;
    state >>>= 0;
    return state;
  };
}

/** A float in [0, 1) with 32 bits of resolution, for a seeded shuffle. */
export function createFloatPrng(seed: number): () => number {
  const next = createPrng(seed);
  return () => next() / 0x1_0000_0000;
}

/**
 * A stable order key for one identifier under one selection context. Changing any part of
 * the context changes the key, so two attempts draw different orders.
 */
export function orderKey(seed: number, parts: readonly string[]): number {
  return hashSeed([String(seed), ...parts]);
}
