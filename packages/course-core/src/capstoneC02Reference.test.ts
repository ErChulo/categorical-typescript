import { describe, expect, it } from 'vitest';

/**
 * C02 reference solution and independent answer verification.
 *
 * These are synthetic course rules for C02 (2026-12-18); they are not real actuarial,
 * mortality, discount, legal or plan-administration rules. The test file keeps the reference
 * implementation local so the course core does not export capstone answer code.
 */

type BasisName = 'basis-a' | 'basis-b';
type FourNumbers = readonly [number, number, number, number];

type Basis = {
  readonly name: BasisName;
  readonly weights: FourNumbers;
};

type Stream = {
  readonly payments: FourNumbers;
};

type Either<A, B> =
  | { readonly tag: 'left'; readonly value: A }
  | { readonly tag: 'right'; readonly value: B };

type PaymentOption =
  | { readonly tag: 'level'; readonly annualUnits: number }
  | { readonly tag: 'schedule'; readonly stream: Stream };

const BASIS_A: Basis = { name: 'basis-a', weights: [4, 3, 2, 1] };
const BASIS_B: Basis = { name: 'basis-b', weights: [1, 2, 3, 4] };

function assertNever(value: never): never {
  throw new Error(`Unexpected value: ${String(value)}`);
}

function valueUnits(basis: Basis, stream: Stream): number {
  const [w0, w1, w2, w3] = basis.weights;
  const [p0, p1, p2, p3] = stream.payments;
  return p0 * w0 + p1 * w1 + p2 * w2 + p3 * w3;
}

function equivalent(basis: Basis, first: Stream, second: Stream): boolean {
  return valueUnits(basis, first) === valueUnits(basis, second);
}

function toCurried<A, B, C>(fn: (a: A, b: B) => C): (a: A) => (b: B) => C {
  return (a) => (b) => fn(a, b);
}

function fromCurried<A, B, C>(fn: (a: A) => (b: B) => C): (a: A, b: B) => C {
  return (a, b) => fn(a)(b);
}

const makeValueRule = toCurried(valueUnits);

function toHandlers<A, B, C>(
  fn: (value: Either<A, B>) => C,
): readonly [(a: A) => C, (b: B) => C] {
  return [(a) => fn({ tag: 'left', value: a }), (b) => fn({ tag: 'right', value: b })];
}

function fromHandlers<A, B, C>(
  handlers: readonly [(a: A) => C, (b: B) => C],
): (value: Either<A, B>) => C {
  const [left, right] = handlers;
  return (value) => {
    switch (value.tag) {
      case 'left':
        return left(value.value);
      case 'right':
        return right(value.value);
      default:
        return assertNever(value);
    }
  };
}

function toProjections<A, B, C>(
  fn: (a: A) => readonly [B, C],
): readonly [(a: A) => B, (a: A) => C] {
  return [(a) => fn(a)[0], (a) => fn(a)[1]];
}

function fromProjections<A, B, C>(
  projections: readonly [(a: A) => B, (a: A) => C],
): (a: A) => readonly [B, C] {
  const [toB, toC] = projections;
  return (a) => [toB(a), toC(a)];
}

function optionStream(option: PaymentOption): Stream {
  switch (option.tag) {
    case 'level':
      return { payments: [option.annualUnits, option.annualUnits, option.annualUnits, option.annualUnits] };
    case 'schedule':
      return option.stream;
    default:
      return assertNever(option);
  }
}

function valueOption(basis: Basis, option: PaymentOption): number {
  return valueUnits(basis, optionStream(option));
}

function equivalentOption(basis: Basis, first: PaymentOption, second: PaymentOption): boolean {
  return valueOption(basis, first) === valueOption(basis, second);
}

function matchOption<A>(
  option: PaymentOption,
  cases: {
    readonly level: (annualUnits: number) => A;
    readonly schedule: (stream: Stream) => A;
  },
): A {
  switch (option.tag) {
    case 'level':
      return cases.level(option.annualUnits);
    case 'schedule':
      return cases.schedule(option.stream);
    default:
      return assertNever(option);
  }
}

function equivalenceClasses(
  basis: Basis,
  streams: readonly Stream[],
): readonly (readonly Stream[])[] {
  const groups = new Map<number, Stream[]>();
  for (const stream of streams) {
    const key = valueUnits(basis, stream);
    const group = groups.get(key);
    if (group === undefined) groups.set(key, [stream]);
    else group.push(stream);
  }
  return [...groups.entries()]
    .sort(([first], [second]) => first - second)
    .map(([, group]) => group);
}

function level(annualUnits: number): PaymentOption {
  return { tag: 'level', annualUnits };
}

function schedule(stream: Stream): PaymentOption {
  return { tag: 'schedule', stream };
}

const S: Stream = { payments: [100, 200, 300, 400] };
const R: Stream = { payments: [400, 300, 200, 100] };
const ZERO_TWO_HUNDRED: Stream = { payments: [200, 0, 0, 200] };

function universe(): readonly Stream[] {
  const streams: Stream[] = [];
  for (const p0 of [0, 100, 200]) {
    for (const p1 of [0, 100, 200]) {
      for (const p2 of [0, 100, 200]) {
        for (const p3 of [0, 100, 200]) {
          streams.push({ payments: [p0, p1, p2, p3] });
        }
      }
    }
  }
  return streams;
}

describe('C02 reference solution', () => {
  it('defines two synthetic bases and values streams with exact integer arithmetic', () => {
    expect(BASIS_A).toEqual({ name: 'basis-a', weights: [4, 3, 2, 1] });
    expect(BASIS_B).toEqual({ name: 'basis-b', weights: [1, 2, 3, 4] });
    expect(valueUnits(BASIS_A, S)).toBe(2000);
    expect(valueUnits(BASIS_B, S)).toBe(3000);
    expect(valueUnits(BASIS_A, R)).toBe(3000);
    expect(valueUnits(BASIS_B, R)).toBe(2000);
    expect(valueOption(BASIS_A, level(200))).toBe(2000);
    expect(valueOption(BASIS_B, level(200))).toBe(2000);
    expect(valueOption(BASIS_A, level(300))).toBe(3000);
    expect(valueOption(BASIS_B, level(300))).toBe(3000);

    const L200: Stream = { payments: [200, 200, 200, 200] };
    const L300: Stream = { payments: [300, 300, 300, 300] };
    expect(equivalent(BASIS_A, S, L200)).toBe(true);
    expect(equivalent(BASIS_B, S, L200)).toBe(false);
    expect(equivalent(BASIS_A, S, L300)).toBe(false);
    expect(equivalent(BASIS_B, S, L300)).toBe(true);
    expect(equivalent(BASIS_A, R, L300)).toBe(true);
    expect(equivalent(BASIS_B, R, L200)).toBe(true);
    expect(equivalent(BASIS_A, S, R)).toBe(false);
    expect(equivalent(BASIS_B, S, R)).toBe(false);

    // Equivalence under one basis is an equivalence relation.
    const couples = [
      [S, L200],
      [L200, S],
      [S, S],
      [R, L300],
      [L300, L200],
    ] as const;
    expect(couples.every(([first, second]) => equivalent(BASIS_A, first, second) === equivalent(BASIS_A, second, first))).toBe(true);
    expect(equivalent(BASIS_A, S, S)).toBe(true);
  });

  it('curries and uncurries the valuation map with both round trips', () => {
    const direct = (a: number, b: string): string => `${a}:${b}`;
    expect(fromCurried(toCurried(direct))(2, 'x')).toBe('2:x');
    const curried = (a: number) => (b: string): string => `${a}:${b}`;
    expect(toCurried(fromCurried(curried))(3)('y')).toBe('3:y');

    const valueA = makeValueRule(BASIS_A);
    const valueB = makeValueRule(BASIS_B);
    expect(valueA(S)).toBe(2000);
    expect(valueA(R)).toBe(3000);
    expect(valueB(S)).toBe(3000);
    expect(valueB(R)).toBe(2000);
    expect(valueA(S)).toBe(valueUnits(BASIS_A, S));
    expect(valueB(R)).toBe(valueUnits(BASIS_B, R));
    expect(fromCurried(makeValueRule)(BASIS_A, S)).toBe(valueUnits(BASIS_A, S));
    expect(toCurried(fromCurried(makeValueRule))(BASIS_B)(S)).toBe(valueUnits(BASIS_B, S));
    const evalRule = (rule: (stream: Stream) => number, stream: Stream): number => rule(stream);
    expect(evalRule(valueA, S)).toBe(valueUnits(BASIS_A, S));

    // |Value| = 5, |Basis| = 2, |Stream| = 3.
    expect(5 ** (2 * 3)).toBe(15625);
    expect((5 ** 3) ** 2).toBe(15625);
  });

  it('converts sum handlers in both directions and counts the exponential', () => {
    const direct = (value: Either<number, string>): string =>
      value.tag === 'left' ? `n:${value.value}` : `s:${value.value}`;
    const rebuilt = fromHandlers(toHandlers(direct));
    for (const value of [
      { tag: 'left', value: 7 },
      { tag: 'left', value: -1 },
      { tag: 'right', value: 'alpha' },
    ] as const) {
      expect(rebuilt(value)).toBe(direct(value));
    }
    const handlers = [(n: number) => `n:${n}`, (s: string) => `s:${s}`] as const;
    const back = toHandlers(fromHandlers(handlers));
    expect([1, 2, 3].every((n) => back[0](n) === handlers[0](n))).toBe(true);
    expect(['a', 'b', 'c'].every((s) => back[1](s) === handlers[1](s))).toBe(true);

    const describeChoice = (choice: Either<Basis, Stream>): string | number =>
      choice.tag === 'left' ? choice.value.name : valueUnits(BASIS_A, choice.value);
    const [basisHandler, streamHandler] = toHandlers(describeChoice);
    expect(basisHandler(BASIS_A)).toBe('basis-a');
    expect(streamHandler(S)).toBe(2000);
    expect(fromHandlers([basisHandler, streamHandler])({ tag: 'right', value: S })).toBe(2000);

    // |A| = 2, |B| = 3, |C| = 5: |C^(A + B)| = |C|^|A| * |C|^|B| = |C|^(|A| + |B|).
    expect(5 ** (2 + 3)).toBe(3125);
    expect(5 ** 2 * 5 ** 3).toBe(3125);
  });

  it('pairs projections in both directions and counts the product exponential', () => {
    const direct = (n: number): readonly [number, string] => [n + 1, n % 2 === 0 ? 'even' : 'odd'];
    const rebuilt = fromProjections(toProjections(direct));
    for (const n of [-1, 0, 1, 2, 10]) expect(rebuilt(n)).toEqual(direct(n));
    const projections = [(n: number) => n + 1, (n: number) => (n % 2 === 0 ? 'even' : 'odd')] as const;
    const back = toProjections(fromProjections(projections));
    expect([-2, 0, 3, 9].every((n) => back[0](n) === projections[0](n) && back[1](n) === projections[1](n))).toBe(true);

    // |A| = 2, |B| = 3, |C| = 2: |(B x C)^A| = (|B| * |C|)^|A| = |B|^|A| * |C|^|A|.
    expect((3 * 2) ** 2).toBe(36);
    expect(3 ** 2 * 2 ** 2).toBe(36);
  });

  it('models payment options, computes relative equivalence and matches every tag', () => {
    expect(optionStream(level(300))).toEqual({ payments: [300, 300, 300, 300] });
    expect(optionStream(schedule(S))).toBe(S);
    expect(valueOption(BASIS_B, level(300))).toBe(3000);
    expect(equivalentOption(BASIS_B, level(300), schedule(S))).toBe(true);
    expect(equivalentOption(BASIS_A, level(300), schedule(S))).toBe(false);
    expect(equivalentOption(BASIS_A, level(200), schedule(S))).toBe(true);
    expect(equivalentOption(BASIS_B, level(200), schedule(S))).toBe(false);
    expect(equivalentOption(BASIS_A, level(200), schedule(R))).toBe(false);
    expect(equivalentOption(BASIS_B, level(200), schedule(R))).toBe(true);

    const cases = {
      level: (annualUnits: number) => `level:${annualUnits}`,
      schedule: (stream: Stream) => `schedule:${valueUnits(BASIS_A, stream)}`,
    };
    expect(matchOption(level(300), cases)).toBe('level:300');
    expect(matchOption(schedule(S), cases)).toBe('schedule:2000');

    // @ts-expect-error - matchOption requires both the level and schedule handlers.
    const missingBranch = matchOption(level(300), { level: (u: number) => u });
    expect(missingBranch).toBe(300);
  });

  it('partitions the finite universe under basis A and derives the class counts', () => {
    const streams = universe();
    expect(streams).toHaveLength(81);
    const groups = equivalenceClasses(BASIS_A, streams);
    expect(groups).toHaveLength(21);
    expect(groups.map((group) => valueUnits(BASIS_A, group[0]!))).toEqual(
      Array.from({ length: 21 }, (_, index) => index * 100),
    );
    expect(groups.reduce((total, group) => total + group.length, 0)).toBe(81);
    for (const group of groups) {
      const value = valueUnits(BASIS_A, group[0]!);
      expect(group.every((stream) => valueUnits(BASIS_A, stream) === value)).toBe(true);
    }
    const targetClass = groups.find((group) =>
      group.some((stream) => stream.payments.every((payment, index) => payment === ZERO_TWO_HUNDRED.payments[index])),
    );
    expect(targetClass).toHaveLength(7);
    expect(groups[10]).toHaveLength(7);

    const groupsB = equivalenceClasses(BASIS_B, streams);
    expect(groupsB).toHaveLength(21);
    expect(groupsB.reduce((total, group) => total + group.length, 0)).toBe(81);
  });

  it('keeps frozen inputs unchanged and returns deterministic results', () => {
    const basis = Object.freeze({ ...BASIS_A, weights: Object.freeze([...BASIS_A.weights]) as FourNumbers });
    const stream = Object.freeze({ payments: Object.freeze([...S.payments]) as FourNumbers });
    const option = Object.freeze(level(200));
    const first = valueUnits(basis, stream);
    const second = valueUnits(basis, stream);
    expect(first).toBe(second);
    expect(valueOption(basis, option)).toBe(2000);
    expect(equivalent(basis, stream, stream)).toBe(true);
    expect(Object.isFrozen(basis)).toBe(true);
    expect(Object.isFrozen(stream)).toBe(true);
    expect(stream).toEqual({ payments: [100, 200, 300, 400] });

    const inputs = Object.freeze([stream, stream]);
    const groups = equivalenceClasses(basis, inputs);
    expect(groups).toEqual([[stream, stream]]);
    expect(equivalenceClasses(basis, [])).toEqual([]);
  });
});
