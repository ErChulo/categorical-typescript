import { describe, expect, it } from 'vitest';
import { PRNG_NAME, createFloatPrng, createPrng, hashSeed, orderKey } from './random.ts';

describe('deterministic randomness', () => {
  it('follows the fixed xorshift32 sequence for seed 1', () => {
    const next = createPrng(1);
    expect([next(), next(), next(), next(), next(), next()]).toEqual([
      270369, 67634689, 2647435461, 307599695, 2398689233, 745495504,
    ]);
  });

  it('repeats the same sequence for the same seed', () => {
    const first = createPrng(12345);
    const second = createPrng(12345);
    expect(Array.from({ length: 8 }, first)).toEqual(Array.from({ length: 8 }, second));
  });

  it('replaces a zero seed instead of staying at zero', () => {
    const zero = createPrng(0);
    const replacement = createPrng(0x9e3779b9);
    expect(zero()).toBe(replacement());
    expect(zero()).not.toBe(0);
  });

  it('names the generator it implements', () => {
    expect(PRNG_NAME).toBe('xorshift32');
  });

  it('gives a float below one', () => {
    const next = createFloatPrng(7);
    for (let index = 0; index < 20; index += 1) {
      const value = next();
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThan(1);
    }
  });
});

describe('seed hashing', () => {
  it('is stable for the same parts', () => {
    expect(hashSeed(['RUN-0001', 'M01', 'a'])).toBe(hashSeed(['RUN-0001', 'M01', 'a']));
  });

  it('keeps part boundaries visible', () => {
    expect(hashSeed(['ab', 'c'])).not.toBe(hashSeed(['a', 'bc']));
  });

  it('changes when one part changes', () => {
    expect(hashSeed(['run', 'one'])).not.toBe(hashSeed(['run', 'two']));
  });

  it('never returns zero, which the generator would replace', () => {
    expect(hashSeed([])).not.toBe(0);
  });

  it('orders an id from the seed and the context', () => {
    const seed = hashSeed(['RUN-0001']);
    expect(orderKey(seed, ['attempt-1', 'B-TS01-0001'])).toBe(
      orderKey(seed, ['attempt-1', 'B-TS01-0001']),
    );
    expect(orderKey(seed, ['attempt-1', 'B-TS01-0001'])).not.toBe(
      orderKey(seed, ['attempt-2', 'B-TS01-0001']),
    );
  });
});
