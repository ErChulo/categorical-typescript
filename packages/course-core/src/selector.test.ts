import { describe, expect, it } from 'vitest';
import {
  SELECTOR_VERSION,
  blueprintProblems,
  eligibleItems,
  selectAssignment,
  toAssignmentSnapshot,
  type AssessmentBlueprint,
  type SelectableItem,
  type SelectionRequest,
} from './selector.ts';

const SEED = '00112233445566778899aabbccddeeff';

const blueprint = (over: Partial<AssessmentBlueprint> = {}): AssessmentBlueprint => ({
  id: 'BP-01',
  version: 1,
  count: 2,
  objectives: ['C-A', 'C-B'],
  difficulties: [1, 2],
  codes: [],
  ...over,
});

const item = (over: Partial<SelectableItem> & { id: string }): SelectableItem => ({
  code: 'TS01',
  difficulty: 1,
  conceptIds: ['C-A'],
  status: 'verified',
  ...over,
});

/** Four verified items: two cover C-A and two cover C-B. */
const ITEMS: readonly SelectableItem[] = [
  item({ id: 'B-TS01-0001', conceptIds: ['C-A'] }),
  item({ id: 'B-TS01-0002', conceptIds: ['C-B'] }),
  item({ id: 'B-TS01-0003', conceptIds: ['C-A'], difficulty: 2 }),
  item({ id: 'B-TS01-0004', conceptIds: ['C-B'], difficulty: 2 }),
];

const request = (over: Partial<SelectionRequest> = {}): SelectionRequest => ({
  items: ITEMS,
  runSeed: SEED,
  chapterId: 'M01',
  cycleId: 'CYC-M01-001',
  attemptId: 'ATT-M01-001-01',
  purpose: 'assessment',
  blueprint: blueprint(),
  mastery: ['C-A', 'C-B'],
  exposure: [],
  attempted: [],
  bankVersion: 1,
  ...over,
});

const ids = (result: ReturnType<typeof selectAssignment>): readonly string[] => {
  if (!result.ok) throw new Error(`expected a selection, got ${result.code}`);
  return result.selection.itemIds;
};

describe('assessment blueprint', () => {
  it('accepts the documented shape', () => {
    expect(blueprintProblems(blueprint())).toEqual([]);
  });

  it('rejects a set with no items, no objective or an unknown difficulty', () => {
    expect(blueprintProblems(blueprint({ count: 0 })).join(' ')).toContain('item count');
    expect(blueprintProblems(blueprint({ objectives: [] })).join(' ')).toContain('objective');
    expect(
      blueprintProblems(blueprint({ difficulties: [7 as unknown as 1] })).join(' '),
    ).toContain('Difficulty');
  });

  it('rejects more objectives than items', () => {
    expect(blueprintProblems(blueprint({ count: 1 })).join(' ')).toContain('cover');
  });
});

describe('eligibility', () => {
  it('keeps verified items inside the learned concepts', () => {
    const result = eligibleItems(
      [...ITEMS, item({ id: 'B-TS01-0005', conceptIds: ['C-UNTAUGHT'] })],
      blueprint(),
      ['C-A', 'C-B'],
    );
    expect(result.items.map((entry) => entry.id)).toEqual([
      'B-TS01-0001',
      'B-TS01-0002',
      'B-TS01-0003',
      'B-TS01-0004',
    ]);
  });

  it('drops drafts, blocked items, other difficulties and other codes', () => {
    const result = eligibleItems(
      [
        item({ id: 'B-TS01-0001', status: 'draft' }),
        item({ id: 'B-TS01-0002', status: 'blocked' }),
        item({ id: 'B-TS01-0003', difficulty: 5 }),
        item({ id: 'B-TS01-0004', code: 'TS09' }),
      ],
      blueprint({ codes: ['TS01'] }),
      ['C-A', 'C-B'],
    );
    expect(result.items).toEqual([]);
  });

  it('reports a duplicate item id instead of counting it twice', () => {
    const first = item({ id: 'B-TS01-0001' });
    const result = eligibleItems([first, first], blueprint(), ['C-A', 'C-B']);
    expect(result.items).toHaveLength(1);
    expect(result.duplicates).toEqual(['B-TS01-0001']);
  });
});

describe('deterministic selection', () => {
  it('gives the same set and order for the same stored inputs', () => {
    expect(ids(selectAssignment(request()))).toEqual(ids(selectAssignment(request())));
  });

  it('does not depend on the order of the bank file', () => {
    const reversed = [...ITEMS].reverse();
    expect(ids(selectAssignment(request({ items: reversed })))).toEqual(
      ids(selectAssignment(request())),
    );
  });

  it('draws a different order for another attempt', () => {
    const wide = blueprint({ count: 4, objectives: ['C-A'] });
    const first = ids(selectAssignment(request({ blueprint: wide })));
    const second = ids(
      selectAssignment(
        request({ blueprint: wide, attemptId: 'ATT-M01-001-02' }),
      ),
    );
    expect([...second]).not.toEqual([...first]);
  });

  it('covers every objective in one set', () => {
    const chosen = ids(selectAssignment(request()));
    expect(chosen).toHaveLength(2);
    const covered = new Set(
      ITEMS.filter((entry) => chosen.includes(entry.id)).flatMap((entry) => entry.conceptIds),
    );
    expect([...covered].sort()).toEqual(['C-A', 'C-B']);
  });

  it('never lists an item twice', () => {
    const chosen = ids(
      selectAssignment(request({ blueprint: blueprint({ count: 4, objectives: ['C-A'] }) })),
    );
    expect(new Set(chosen).size).toBe(chosen.length);
  });

  it('prefers items the learner has not seen', () => {
    const first = ids(selectAssignment(request()));
    const second = ids(selectAssignment(request({ exposure: first })));
    expect(second.filter((id) => first.includes(id))).toEqual([]);
  });

  it('prefers an unattempted variant of an attempted family over a seen base item', () => {
    const family = blueprint({ count: 1, objectives: ['C-A'] });
    const items = [
      item({ id: 'B-TS01-0001' }),
      item({ id: 'B-TS01-0003', variantOf: 'B-TS01-0001' }),
      item({ id: 'B-TS01-0004', variantOf: 'B-TS01-0001' }),
    ];
    const chosen = ids(
      selectAssignment(
        request({
          items,
          blueprint: family,
          exposure: ['B-TS01-0001', 'B-TS01-0003', 'B-TS01-0004'],
          attempted: ['B-TS01-0001'],
        }),
      ),
    );
    expect(chosen).toHaveLength(1);
    expect(['B-TS01-0003', 'B-TS01-0004']).toContain(chosen[0]);
  });

  it('prefers a never-shown item over an unattempted variant', () => {
    const family = blueprint({ count: 1, objectives: ['C-A'] });
    const chosen = ids(
      selectAssignment(
        request({
          blueprint: family,
          items: [
            item({ id: 'B-TS01-0001' }),
            item({ id: 'B-TS01-0002' }),
            item({ id: 'B-TS01-0003', variantOf: 'B-TS01-0001' }),
          ],
          exposure: ['B-TS01-0001', 'B-TS01-0003'],
          attempted: ['B-TS01-0001'],
        }),
      ),
    );
    expect(chosen).toEqual(['B-TS01-0002']);
  });

  it('falls back to the least recently seen item when every variant was attempted', () => {
    const family = blueprint({ count: 1, objectives: ['C-A'] });
    const items = [
      item({ id: 'B-TS01-0001' }),
      item({ id: 'B-TS01-0003', variantOf: 'B-TS01-0001' }),
      item({ id: 'B-TS01-0004', variantOf: 'B-TS01-0001' }),
    ];
    const chosen = ids(
      selectAssignment(
        request({
          items,
          blueprint: family,
          exposure: ['B-TS01-0003', 'B-TS01-0004', 'B-TS01-0001'],
          attempted: ['B-TS01-0003', 'B-TS01-0004', 'B-TS01-0001'],
        }),
      ),
    );
    expect(chosen).toEqual(['B-TS01-0003']);
  });

  it('does not treat a variant as special when its family was never attempted', () => {
    const family = blueprint({ count: 1, objectives: ['C-A'] });
    const chosen = ids(
      selectAssignment(
        request({
          blueprint: family,
          items: [
            item({ id: 'B-TS01-0001' }),
            item({ id: 'B-TS01-0003', variantOf: 'B-TS01-0001' }),
          ],
          exposure: ['B-TS01-0001', 'B-TS01-0003'],
        }),
      ),
    );
    expect(chosen).toEqual(['B-TS01-0001']);
  });

  it('applies the same coverage rule to additional practice', () => {
    const chosen = ids(selectAssignment(request({ purpose: 'practice' })));
    expect(chosen).toHaveLength(2);
    const covered = new Set(
      ITEMS.filter((entry) => chosen.includes(entry.id)).flatMap((entry) => entry.conceptIds),
    );
    expect([...covered].sort()).toEqual(['C-A', 'C-B']);
  });

  it('stores a snapshot with the version of each input', () => {
    const result = selectAssignment(request());
    if (!result.ok) throw new Error('expected a selection');
    expect(toAssignmentSnapshot(result.selection, '2026-12-11T10:00:00.000Z')).toEqual({
      selectorVersion: SELECTOR_VERSION,
      blueprintId: 'BP-01',
      blueprintVersion: 1,
      bankVersion: 1,
      itemIds: result.selection.itemIds,
      chosenAt: '2026-12-11T10:00:00.000Z',
    });
  });
});

describe('explicit failure instead of a weaker set', () => {
  it('rejects an invalid seed', () => {
    const result = selectAssignment(request({ runSeed: 'not-a-seed' }));
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.code).toBe('invalid-seed');
  });

  it('rejects an invalid blueprint', () => {
    const result = selectAssignment(request({ blueprint: blueprint({ count: 0 }) }));
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.code).toBe('invalid-blueprint');
  });

  it('rejects a bank with a duplicate id', () => {
    const one = item({ id: 'B-TS01-0001', conceptIds: ['C-A'] });
    const result = selectAssignment(request({ items: [...ITEMS, one] }));
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.code).toBe('invalid-bank');
  });

  it('reports an insufficient bank with the eligible count', () => {
    const result = selectAssignment(
      request({ blueprint: blueprint({ count: 4, objectives: ['C-A'] }), items: ITEMS.slice(0, 2) }),
    );
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.code).toBe('insufficient-bank');
    expect(result.eligible).toBe(2);
  });

  it('names the objective no item covers', () => {
    const result = selectAssignment(
      request({ blueprint: blueprint({ count: 1, objectives: ['C-MISSING'] }) }),
    );
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.code).toBe('blueprint-unmet');
    expect(result.missingObjectives).toEqual(['C-MISSING']);
  });
});
