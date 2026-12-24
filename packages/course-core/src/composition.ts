/**
 * Composition model for the M08 visual (AMD-010 §4).
 *
 * f(x) = factor * x, g(y) = y + offset, h = g ∘ f. The model holds the bounds and the
 * constants; the view reads the values, so the diagram and the text cannot disagree.
 * Presentation and time are not here: the caller owns the timer.
 *
 * Pure: no browser, no React, no clock.
 */

export interface CompositionModel {
  readonly min: number;
  readonly max: number;
  readonly initial: number;
  readonly factor: number;
  readonly offset: number;
  /** The distance between two inputs, such as 10 dollars. The default is 1. */
  readonly stride?: number | undefined;
}

/** Four states: the input, the middle value, the result, and the same result along h. */
export const COMPOSITION_STEPS = 4;

export type CompositionStep = 0 | 1 | 2 | 3;

export interface CompositionState {
  readonly step: CompositionStep;
  readonly input: number;
  readonly intermediate: number;
  readonly output: number;
}

/** True when the model admits the input: an integer inside the closed range, on a stride. */
export function isAdmissible(model: CompositionModel, input: number): boolean {
  return (
    Number.isInteger(input) &&
    input >= model.min &&
    input <= model.max &&
    (input - model.min) % (model.stride ?? 1) === 0
  );
}

/** The value of f at x. The caller checks the input first. */
export function applyF(model: CompositionModel, input: number): number {
  return model.factor * input;
}

/** The value of g at y. The caller checks the input first. */
export function applyG(model: CompositionModel, intermediate: number): number {
  return intermediate + model.offset;
}

/** The composed value h(x) = g(f(x)). It is the only source of the displayed result. */
export function applyH(model: CompositionModel, input: number): number {
  return applyG(model, applyF(model, input));
}

/** Values for one input. Invalid input is refused, not clamped. */
export function evaluate(
  model: CompositionModel,
  input: number,
): { readonly input: number; readonly intermediate: number; readonly output: number } {
  if (!isAdmissible(model, input)) {
    throw new RangeError(`Input ${input} is outside ${model.min}..${model.max}.`);
  }
  const intermediate = applyF(model, input);
  return { input, intermediate, output: applyG(model, intermediate) };
}

export function initialState(model: CompositionModel): CompositionState {
  return { step: 0, ...evaluate(model, model.initial) };
}

export function withInput(model: CompositionModel, input: number): CompositionState {
  return { step: 0, ...evaluate(model, input) };
}

export function nextStep(state: CompositionState): CompositionState {
  const step = Math.min(COMPOSITION_STEPS - 1, state.step + 1) as CompositionStep;
  return { ...state, step };
}

export function previousStep(state: CompositionState): CompositionState {
  const step = Math.max(0, state.step - 1) as CompositionStep;
  return { ...state, step };
}

export function resetStep(state: CompositionState): CompositionState {
  return { ...state, step: 0 };
}

/**
 * What the diagram shows at a step. A later value is `null`, not zero, so an unfinished
 * state cannot look like a computed zero.
 */
export function visibleValues(
  state: CompositionState,
): { readonly a: number; readonly b: number | null; readonly c: number | null } {
  return {
    a: state.input,
    b: state.step >= 1 ? state.intermediate : null,
    c: state.step >= 2 ? state.output : null,
  };
}
