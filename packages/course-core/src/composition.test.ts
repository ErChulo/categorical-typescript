import { describe, expect, it } from 'vitest';
import {
  applyH,
  evaluate,
  initialState,
  isAdmissible,
  nextStep,
  previousStep,
  resetStep,
  visibleValues,
  withInput,
  type CompositionModel,
} from './composition.ts';

const model: CompositionModel = { min: 0, max: 20, initial: 5, factor: 2, offset: 10 };

describe('composition model', () => {
  it('computes the reference states for input 5', () => {
    expect(evaluate(model, 5)).toEqual({ input: 5, intermediate: 10, output: 20 });
  });

  it('agrees with an independent formula for all 21 inputs', () => {
    for (let x = model.min; x <= model.max; x += 1) {
      expect(applyH(model, x)).toBe(2 * x + 10);
    }
  });

  it('keeps the endpoints exact', () => {
    expect(evaluate(model, 0).output).toBe(10);
    expect(evaluate(model, 20).output).toBe(50);
  });

  it('refuses an input outside the range or not an integer', () => {
    expect(isAdmissible(model, 21)).toBe(false);
    expect(isAdmissible(model, -1)).toBe(false);
    expect(isAdmissible(model, 1.5)).toBe(false);
    expect(() => evaluate(model, 21)).toThrow(RangeError);
  });

  it('admits only the inputs on a stride', () => {
    const pension: CompositionModel = { min: 50, max: 200, initial: 100, stride: 10, factor: 12, offset: 300 };
    expect(isAdmissible(pension, 130)).toBe(true);
    expect(isAdmissible(pension, 135)).toBe(false);
    // 12 * 130 = 1560, and 1560 + 300 = 1860.
    expect(evaluate(pension, 130)).toEqual({ input: 130, intermediate: 1560, output: 1860 });
  });

  it('starts at step 0 with the initial input', () => {
    const state = initialState(model);
    expect(state.step).toBe(0);
    expect(state.input).toBe(5);
    expect(visibleValues(state)).toEqual({ a: 5, b: null, c: null });
  });

  it('shows one new value per step and stops at the last state', () => {
    const middle = nextStep(initialState(model));
    expect(middle.step).toBe(1);
    expect(visibleValues(middle)).toEqual({ a: 5, b: 10, c: null });
    const end = nextStep(middle);
    expect(end.step).toBe(2);
    expect(visibleValues(end)).toEqual({ a: 5, b: 10, c: 20 });
    // Step 3 shows h alone. h(5) = 2 * 5 + 10 = 20, the same value as g(f(5)).
    const direct = nextStep(end);
    expect(direct.step).toBe(3);
    expect(visibleValues(direct)).toEqual({ a: 5, b: 10, c: 20 });
    expect(nextStep(direct).step).toBe(3);
  });

  it('goes back one step and stops at the first state', () => {
    const end = nextStep(nextStep(initialState(model)));
    expect(previousStep(end).step).toBe(1);
    expect(previousStep(initialState(model)).step).toBe(0);
  });

  it('resets to the first step and keeps the values', () => {
    const end = nextStep(nextStep(initialState(model)));
    expect(resetStep(end)).toEqual({ step: 0, input: 5, intermediate: 10, output: 20 });
  });

  it('a new input returns to step 0', () => {
    const end = nextStep(nextStep(initialState(model)));
    const changed = withInput(model, 7);
    expect(changed.step).toBe(0);
    expect(changed.output).toBe(24);
    expect(nextStep(end).step).toBe(3);
  });
});
