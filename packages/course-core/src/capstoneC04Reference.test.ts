import { describe, expect, it } from 'vitest';

/**
 * C04 reference solution and independent answer verification.
 *
 * These are synthetic course rules for C04 (2026-12-18); they are not real actuarial, pension,
 * mortality, interest, discount, funding, accounting, legal, tax or plan-administration rules.
 * The test file keeps the reference implementation local so the course core does not export
 * capstone answer code.
 */

type BasisId = 'larkspur-a' | 'larkspur-b';
type Status = 'active' | 'terminated';

type Participant = {
  readonly participantId: string;
  readonly ageYears: number;
  readonly serviceMonths: number;
  readonly status: Status;
  readonly annualUnits: number;
};

type ValuationBasis = {
  readonly id: BasisId;
  readonly normalAgeYears: number;
  readonly earlyAgeYears: number;
  readonly vestingThresholdMonths: number;
  readonly earlyServiceMonths: number;
  readonly accrualPermille: number;
  readonly earlyReductionPermillePerMonth: number;
  readonly deferredAugmentationPermille: number;
  readonly paymentWeights: readonly [number, number, number, number];
};

type RetirementTag = 'normal' | 'early' | 'deferred' | 'not-eligible';

type PaymentStream = readonly [number, number, number, number];

type NormalOutcome = {
  readonly tag: 'normal';
  readonly participantId: string;
  readonly accruedAnnualUnits: number;
  readonly annualUnits: number;
  readonly presentValueUnits: number;
};

type EarlyOutcome = {
  readonly tag: 'early';
  readonly participantId: string;
  readonly accruedAnnualUnits: number;
  readonly earlyMonths: number;
  readonly reductionPermille: number;
  readonly annualUnits: number;
  readonly presentValueUnits: number;
};

type DeferredOutcome = {
  readonly tag: 'deferred';
  readonly participantId: string;
  readonly accruedAnnualUnits: number;
  readonly augmentationPermille: number;
  readonly annualUnits: number;
  readonly presentValueUnits: number;
};

type NotEligibleOutcome = {
  readonly tag: 'not-eligible';
  readonly participantId: string;
};

type ValuationOutcome = NormalOutcome | EarlyOutcome | DeferredOutcome | NotEligibleOutcome;

type ValuationSummary = {
  readonly normal: number;
  readonly early: number;
  readonly deferred: number;
  readonly notEligible: number;
  readonly total: number;
  readonly totalAnnualUnits: number;
  readonly totalPresentValueUnits: number;
};

const BASIS_A: ValuationBasis = {
  id: 'larkspur-a',
  normalAgeYears: 65,
  earlyAgeYears: 55,
  vestingThresholdMonths: 60,
  earlyServiceMonths: 360,
  accrualPermille: 20,
  earlyReductionPermillePerMonth: 5,
  deferredAugmentationPermille: 50,
  paymentWeights: [4, 3, 2, 1],
};

const BASIS_B: ValuationBasis = {
  id: 'larkspur-b',
  normalAgeYears: 66,
  earlyAgeYears: 56,
  vestingThresholdMonths: 60,
  earlyServiceMonths: 360,
  accrualPermille: 25,
  earlyReductionPermillePerMonth: 4,
  deferredAugmentationPermille: 80,
  paymentWeights: [3, 2, 1, 1],
};

function assertNever(value: never): never {
  throw new Error(`Unexpected value: ${String(value)}`);
}

function accruedAnnualUnits(participant: Participant, basis: ValuationBasis): number {
  return Math.floor(
    (participant.annualUnits * participant.serviceMonths * basis.accrualPermille) / 12000,
  );
}

function classify(participant: Participant, basis: ValuationBasis): RetirementTag {
  if (
    participant.ageYears >= basis.normalAgeYears &&
    participant.serviceMonths >= basis.vestingThresholdMonths
  ) {
    return 'normal';
  }
  if (
    participant.ageYears >= basis.earlyAgeYears &&
    participant.ageYears < basis.normalAgeYears &&
    participant.serviceMonths >= basis.earlyServiceMonths
  ) {
    return 'early';
  }
  if (
    participant.status === 'terminated' &&
    participant.serviceMonths >= basis.vestingThresholdMonths
  ) {
    return 'deferred';
  }
  return 'not-eligible';
}

function levelStream(annualUnits: number): PaymentStream {
  return [annualUnits, annualUnits, annualUnits, annualUnits];
}

function presentValueUnits(basis: ValuationBasis, stream: PaymentStream): number {
  const [w0, w1, w2, w3] = basis.paymentWeights;
  const [p0, p1, p2, p3] = stream;
  return p0 * w0 + p1 * w1 + p2 * w2 + p3 * w3;
}

function valueParticipant(participant: Participant, basis: ValuationBasis): ValuationOutcome {
  const tag = classify(participant, basis);
  switch (tag) {
    case 'normal': {
      const accrued = accruedAnnualUnits(participant, basis);
      const annualUnits = accrued;
      return {
        tag: 'normal',
        participantId: participant.participantId,
        accruedAnnualUnits: accrued,
        annualUnits,
        presentValueUnits: presentValueUnits(basis, levelStream(annualUnits)),
      };
    }
    case 'early': {
      const accrued = accruedAnnualUnits(participant, basis);
      const earlyMonths = (basis.normalAgeYears - participant.ageYears) * 12;
      const reductionPermille = earlyMonths * basis.earlyReductionPermillePerMonth;
      const annualUnits = Math.floor((accrued * (1000 - reductionPermille)) / 1000);
      return {
        tag: 'early',
        participantId: participant.participantId,
        accruedAnnualUnits: accrued,
        earlyMonths,
        reductionPermille,
        annualUnits,
        presentValueUnits: presentValueUnits(basis, levelStream(annualUnits)),
      };
    }
    case 'deferred': {
      const accrued = accruedAnnualUnits(participant, basis);
      const augmentationPermille = basis.deferredAugmentationPermille;
      const annualUnits = Math.floor((accrued * (1000 + augmentationPermille)) / 1000);
      return {
        tag: 'deferred',
        participantId: participant.participantId,
        accruedAnnualUnits: accrued,
        augmentationPermille,
        annualUnits,
        presentValueUnits: presentValueUnits(basis, levelStream(annualUnits)),
      };
    }
    case 'not-eligible':
      return { tag: 'not-eligible', participantId: participant.participantId };
    default:
      return assertNever(tag);
  }
}

function matchValuation<A>(
  outcome: ValuationOutcome,
  cases: {
    readonly normal: (outcome: NormalOutcome) => A;
    readonly early: (outcome: EarlyOutcome) => A;
    readonly deferred: (outcome: DeferredOutcome) => A;
    readonly notEligible: (outcome: NotEligibleOutcome) => A;
  },
): A {
  switch (outcome.tag) {
    case 'normal':
      return cases.normal(outcome);
    case 'early':
      return cases.early(outcome);
    case 'deferred':
      return cases.deferred(outcome);
    case 'not-eligible':
      return cases.notEligible(outcome);
    default:
      return assertNever(outcome);
  }
}

function valuePortfolio(
  participants: readonly Participant[],
  basis: ValuationBasis,
): readonly ValuationOutcome[] {
  return participants
    .map((participant) => valueParticipant(participant, basis))
    .sort((first, second) =>
      first.participantId < second.participantId
        ? -1
        : first.participantId > second.participantId
          ? 1
          : 0,
    );
}

function summarizeValuation(entries: readonly ValuationOutcome[]): ValuationSummary {
  const totals = entries.reduce(
    (current, outcome) => {
      const part = matchValuation(outcome, {
        normal: (value) => ({
          normal: 1,
          early: 0,
          deferred: 0,
          notEligible: 0,
          totalAnnualUnits: value.annualUnits,
          totalPresentValueUnits: value.presentValueUnits,
        }),
        early: (value) => ({
          normal: 0,
          early: 1,
          deferred: 0,
          notEligible: 0,
          totalAnnualUnits: value.annualUnits,
          totalPresentValueUnits: value.presentValueUnits,
        }),
        deferred: (value) => ({
          normal: 0,
          early: 0,
          deferred: 1,
          notEligible: 0,
          totalAnnualUnits: value.annualUnits,
          totalPresentValueUnits: value.presentValueUnits,
        }),
        notEligible: () => ({
          normal: 0,
          early: 0,
          deferred: 0,
          notEligible: 1,
          totalAnnualUnits: 0,
          totalPresentValueUnits: 0,
        }),
      });
      return {
        normal: current.normal + part.normal,
        early: current.early + part.early,
        deferred: current.deferred + part.deferred,
        notEligible: current.notEligible + part.notEligible,
        totalAnnualUnits: current.totalAnnualUnits + part.totalAnnualUnits,
        totalPresentValueUnits: current.totalPresentValueUnits + part.totalPresentValueUnits,
      };
    },
    {
      normal: 0,
      early: 0,
      deferred: 0,
      notEligible: 0,
      totalAnnualUnits: 0,
      totalPresentValueUnits: 0,
    },
  );
  return { ...totals, total: entries.length };
}

const SAMPLE_ROSTER: readonly Participant[] = [
  {
    participantId: 'LK-101',
    ageYears: 67,
    serviceMonths: 420,
    status: 'active',
    annualUnits: 800,
  },
  {
    participantId: 'LK-102',
    ageYears: 58,
    serviceMonths: 372,
    status: 'active',
    annualUnits: 720,
  },
  {
    participantId: 'LK-103',
    ageYears: 52,
    serviceMonths: 240,
    status: 'terminated',
    annualUnits: 500,
  },
  {
    participantId: 'LK-104',
    ageYears: 60,
    serviceMonths: 360,
    status: 'terminated',
    annualUnits: 600,
  },
  {
    participantId: 'LK-105',
    ageYears: 40,
    serviceMonths: 24,
    status: 'active',
    annualUnits: 900,
  },
  {
    participantId: 'LK-106',
    ageYears: 65,
    serviceMonths: 180,
    status: 'terminated',
    annualUnits: 600,
  },
];

const rosterParticipant = (participantId: string): Participant => {
  const found = SAMPLE_ROSTER.find((participant) => participant.participantId === participantId);
  if (found === undefined) throw new Error(`missing sample participant ${participantId}`);
  return found;
};

describe('C04 reference solution', () => {
  it('derives the sample accrual under both fictional bases', () => {
    const sample = rosterParticipant('LK-101');
    expect(accruedAnnualUnits(sample, BASIS_A)).toBe(560);
    expect(accruedAnnualUnits(sample, BASIS_B)).toBe(700);
    expect(accruedAnnualUnits(rosterParticipant('LK-102'), BASIS_A)).toBe(446);
    expect(accruedAnnualUnits(rosterParticipant('LK-102'), BASIS_B)).toBe(558);
  });

  it('classifies every sample tag and applies the stated priority order', () => {
    expect(SAMPLE_ROSTER.map((participant) => classify(participant, BASIS_A))).toEqual([
      'normal',
      'early',
      'deferred',
      'early',
      'not-eligible',
      'normal',
    ]);
    expect(classify(rosterParticipant('LK-104'), BASIS_A)).toBe('early');
    expect(classify(rosterParticipant('LK-106'), BASIS_A)).toBe('normal');
    expect(classify(rosterParticipant('LK-106'), BASIS_B)).toBe('deferred');
    const tagsA = SAMPLE_ROSTER.map((participant) => classify(participant, BASIS_A));
    expect(tagsA.filter((tag) => tag === 'normal')).toHaveLength(2);
    expect(tagsA.filter((tag) => tag === 'early')).toHaveLength(2);
    expect(tagsA.filter((tag) => tag === 'deferred')).toHaveLength(1);
    expect(tagsA.filter((tag) => tag === 'not-eligible')).toHaveLength(1);
  });

  it('adjusts early and deferred outcomes and derives the early sample values', () => {
    const early = valueParticipant(rosterParticipant('LK-102'), BASIS_A);
    if (early.tag !== 'early') throw new Error('LK-102 must classify as early');
    expect(early.accruedAnnualUnits).toBe(446);
    expect(early.earlyMonths).toBe(84);
    expect(early.reductionPermille).toBe(420);
    expect(early.annualUnits).toBe(258);
    expect(early.presentValueUnits).toBe(2580);

    const deferred = valueParticipant(rosterParticipant('LK-103'), BASIS_A);
    if (deferred.tag !== 'deferred') throw new Error('LK-103 must classify as deferred');
    expect(deferred.accruedAnnualUnits).toBe(200);
    expect(deferred.augmentationPermille).toBe(50);
    expect(deferred.annualUnits).toBe(210);
    expect(deferred.presentValueUnits).toBe(2100);

    const normal = valueParticipant(rosterParticipant('LK-106'), BASIS_A);
    if (normal.tag !== 'normal') throw new Error('LK-106 must classify as normal under BASIS_A');
    expect(normal.accruedAnnualUnits).toBe(180);
    expect(normal.annualUnits).toBe(180);
    expect(normal.presentValueUnits).toBe(1800);

    const notEligible = valueParticipant(rosterParticipant('LK-105'), BASIS_A);
    expect(notEligible).toEqual({ tag: 'not-eligible', participantId: 'LK-105' });
  });

  it('values the sorted portfolio and derives present values and the entry count', () => {
    const entries = valuePortfolio(SAMPLE_ROSTER, BASIS_A);
    expect(entries.map((entry) => entry.participantId)).toEqual([
      'LK-101',
      'LK-102',
      'LK-103',
      'LK-104',
      'LK-105',
      'LK-106',
    ]);
    expect(entries).toHaveLength(6);
    expect(entries.map((entry) => entry.tag)).toEqual([
      'normal',
      'early',
      'deferred',
      'early',
      'not-eligible',
      'normal',
    ]);
    const early = entries.find((entry) => entry.participantId === 'LK-102');
    if (early === undefined || early.tag !== 'early') {
      throw new Error('the sample needs the early LK-102 entry');
    }
    expect(early.presentValueUnits).toBe(2580);
    expect(valuePortfolio([...SAMPLE_ROSTER].reverse(), BASIS_A)).toEqual(entries);
    expect(levelStream(258)).toEqual([258, 258, 258, 258]);
    expect(presentValueUnits(BASIS_A, [1, 2, 3, 4])).toBe(20);
    expect(presentValueUnits(BASIS_B, [1, 2, 3, 4])).toBe(14);
  });

  it('summarizes the sample roster and uses every exhaustive handler', () => {
    const entries = valuePortfolio(SAMPLE_ROSTER, BASIS_A);
    expect(summarizeValuation(entries)).toEqual({
      normal: 2,
      early: 2,
      deferred: 1,
      notEligible: 1,
      total: 6,
      totalAnnualUnits: 1460,
      totalPresentValueUnits: 14600,
    });
    expect(summarizeValuation(entries).totalAnnualUnits).toBe(1460);
    expect(summarizeValuation(entries).totalPresentValueUnits).toBe(14600);

    const tags = entries.map((entry) =>
      matchValuation(entry, {
        normal: () => 'normal',
        early: () => 'early',
        deferred: () => 'deferred',
        notEligible: () => 'not-eligible',
      }),
    );
    expect(tags).toEqual([
      'normal',
      'early',
      'deferred',
      'early',
      'not-eligible',
      'normal',
    ]);
    // @ts-expect-error - matchValuation requires every handler, including notEligible.
    const missingBranch = matchValuation(entries[0]!, {
      normal: () => 'normal',
      early: () => 'early',
      deferred: () => 'deferred',
    });
    expect(missingBranch).toBe('normal');
  });

  it('keeps both bases valid and derives their different summaries', () => {
    const validBasis = (basis: ValuationBasis): boolean =>
      basis.earlyAgeYears < basis.normalAgeYears &&
      basis.vestingThresholdMonths <= basis.earlyServiceMonths &&
      basis.earlyReductionPermillePerMonth * 12 * (basis.normalAgeYears - basis.earlyAgeYears) <=
        1000;
    expect(validBasis(BASIS_A)).toBe(true);
    expect(validBasis(BASIS_B)).toBe(true);
    expect(classify(rosterParticipant('LK-106'), BASIS_B)).toBe('deferred');
    const summaryB = summarizeValuation(valuePortfolio(SAMPLE_ROSTER, BASIS_B));
    expect(summaryB).toEqual({
      normal: 1,
      early: 2,
      deferred: 2,
      notEligible: 1,
      total: 6,
      totalAnnualUnits: 1876,
      totalPresentValueUnits: 13132,
    });
    expect(valuePortfolio([], BASIS_A)).toEqual([]);
    expect(summarizeValuation([])).toEqual({
      normal: 0,
      early: 0,
      deferred: 0,
      notEligible: 0,
      total: 0,
      totalAnnualUnits: 0,
      totalPresentValueUnits: 0,
    });
  });

  it('floors exact divisions and keeps frozen inputs unchanged', () => {
    const tiny: Participant = {
      participantId: 'LK-901',
      ageYears: 66,
      serviceMonths: 12,
      status: 'active',
      annualUnits: 100,
    };
    expect(accruedAnnualUnits(tiny, BASIS_A)).toBe(2);
    const floorEarly: Participant = {
      participantId: 'LK-902',
      ageYears: 64,
      serviceMonths: 360,
      status: 'active',
      annualUnits: 1,
    };
    const early = valueParticipant(floorEarly, BASIS_A);
    if (early.tag !== 'early') throw new Error('the early boundary sample must classify as early');
    expect(early.accruedAnnualUnits).toBe(0);
    expect(early.annualUnits).toBe(0);

    const frozenRoster = Object.freeze(
      SAMPLE_ROSTER.map((participant) => Object.freeze({ ...participant })),
    );
    const before = JSON.stringify(frozenRoster);
    const first = valuePortfolio(frozenRoster, BASIS_A);
    const second = valuePortfolio(frozenRoster, BASIS_A);
    expect(first).toEqual(second);
    expect(JSON.stringify(frozenRoster)).toBe(before);
    expect(Object.isFrozen(frozenRoster)).toBe(true);
    expect(JSON.stringify(summarizeValuation(first))).toBe(
      JSON.stringify(summarizeValuation(second)),
    );
  });
});
