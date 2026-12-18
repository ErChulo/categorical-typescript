import { describe, expect, it } from 'vitest';

/**
 * C06 reference solution and independent answer verification.
 *
 * These are synthetic course data and rules for C06 (2026-12-18); they are not real pension,
 * claims, underwriting, billing, tax, legal or plan-administration data, and the units are
 * fictional course units, not money. The test file keeps the reference implementation local so
 * the course core does not export capstone answer code.
 */

type BasisId = 'larkspur-a' | 'larkspur-b';
type RetirementTag = 'normal' | 'early' | 'deferred' | 'not-eligible';
type ReviewReason = 'low-service' | 'large-adjustment' | 'manual-review';
type CaseFilter = 'all' | 'review' | 'eligible';
type CaseStatus = 'review-open' | 'review-cleared' | 'no-review';
type EmptyState = 'no-cases' | 'no-review-matches' | 'no-eligible-matches' | null;

type WorkbenchCase = {
  readonly caseId: string;
  readonly retirementTag: RetirementTag;
  readonly annualUnits: number;
  readonly presentValueUnits: number;
  readonly finalUnits: number;
  readonly reviewReasons: readonly ReviewReason[];
};

type Workspace = {
  readonly format: 'larkspur-workbench';
  readonly version: 2;
  readonly workspaceId: string;
  readonly basisId: BasisId;
  readonly selectedCaseId: string | null;
  readonly filter: CaseFilter;
  readonly cases: readonly WorkbenchCase[];
  readonly clearedReviewIds: readonly string[];
};

type WorkbenchAction =
  | { readonly kind: 'select-basis'; readonly basisId: BasisId }
  | { readonly kind: 'set-filter'; readonly filter: CaseFilter }
  | { readonly kind: 'select-case'; readonly caseId: string | null }
  | { readonly kind: 'clear-review'; readonly caseId: string }
  | { readonly kind: 'restore-review'; readonly caseId: string };

type StatusCounts = {
  readonly open: number;
  readonly cleared: number;
  readonly none: number;
};

type WorkbenchView = {
  readonly visibleCaseIds: readonly string[];
  readonly visibleFinalUnits: number;
  readonly openReviewCount: number;
  readonly selectedCaseId: string | null;
  readonly emptyState: EmptyState;
};

type ImportCode =
  | 'not-object'
  | 'unknown-format'
  | 'unsupported-version'
  | 'missing-field'
  | 'invalid-type'
  | 'not-integer'
  | 'out-of-range'
  | 'invalid-option'
  | 'invalid-id'
  | 'duplicate-id'
  | 'unknown-case'
  | 'unknown-key';

type ImportIssue = {
  readonly path: string;
  readonly code: ImportCode;
};

type ImportResult =
  | { readonly ok: true; readonly workspace: Workspace; readonly migratedFrom: 1 | null }
  | { readonly ok: false; readonly errors: readonly ImportIssue[] };

function assertNever(value: never): never {
  throw new Error(`Unexpected value: ${String(value)}`);
}

const CASE_ID_PATTERN = /^LK-\d{3}$/;
const WORKSPACE_ID_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function isRetirementTag(value: unknown): value is RetirementTag {
  return (
    value === 'normal' || value === 'early' || value === 'deferred' || value === 'not-eligible'
  );
}

function isReviewReason(value: unknown): value is ReviewReason {
  return value === 'low-service' || value === 'large-adjustment' || value === 'manual-review';
}

function isRecord(value: unknown): value is Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false;
  const prototype: unknown = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

function isVisible(state: Workspace, row: WorkbenchCase): boolean {
  switch (state.filter) {
    case 'all':
      return true;
    case 'review':
      return row.reviewReasons.length > 0 && !state.clearedReviewIds.includes(row.caseId);
    case 'eligible':
      return row.retirementTag !== 'not-eligible';
    default:
      return assertNever(state.filter);
  }
}

function visibleCases(state: Workspace): readonly WorkbenchCase[] {
  return state.cases.filter((row) => isVisible(state, row));
}

function firstVisibleId(state: Workspace): string | null {
  return visibleCases(state)[0]?.caseId ?? null;
}

function selectionIsVisible(state: Workspace): boolean {
  return (
    state.selectedCaseId !== null &&
    state.cases.some(
      (row) => row.caseId === state.selectedCaseId && isVisible(state, row),
    )
  );
}

function reduceWorkspace(state: Workspace, action: WorkbenchAction): Workspace {
  switch (action.kind) {
    case 'select-basis':
      return { ...state, basisId: action.basisId };
    case 'set-filter': {
      const candidate: Workspace = { ...state, filter: action.filter };
      if (candidate.selectedCaseId !== null && !selectionIsVisible(candidate)) {
        return { ...candidate, selectedCaseId: firstVisibleId(candidate) };
      }
      return candidate;
    }
    case 'select-case': {
      if (action.caseId === null) return { ...state, selectedCaseId: null };
      const row = state.cases.find((item) => item.caseId === action.caseId);
      if (row === undefined || !isVisible(state, row)) return state;
      return { ...state, selectedCaseId: action.caseId };
    }
    case 'clear-review': {
      const row = state.cases.find((item) => item.caseId === action.caseId);
      if (
        row === undefined ||
        row.reviewReasons.length === 0 ||
        state.clearedReviewIds.includes(action.caseId)
      ) {
        return state;
      }
      const candidate: Workspace = {
        ...state,
        clearedReviewIds: [...state.clearedReviewIds, action.caseId],
      };
      if (candidate.filter === 'review' && candidate.selectedCaseId === action.caseId) {
        return { ...candidate, selectedCaseId: firstVisibleId(candidate) };
      }
      return candidate;
    }
    case 'restore-review': {
      if (!state.clearedReviewIds.includes(action.caseId)) return state;
      return {
        ...state,
        clearedReviewIds: state.clearedReviewIds.filter((id) => id !== action.caseId),
      };
    }
    default:
      return assertNever(action);
  }
}

function caseStatus(row: WorkbenchCase, clearedReviewIds: readonly string[]): CaseStatus {
  if (row.reviewReasons.length === 0) return 'no-review';
  return clearedReviewIds.includes(row.caseId) ? 'review-cleared' : 'review-open';
}

function statusCounts(state: Workspace): StatusCounts {
  let open = 0;
  let cleared = 0;
  let none = 0;
  for (const row of state.cases) {
    const status = caseStatus(row, state.clearedReviewIds);
    if (status === 'review-open') open += 1;
    else if (status === 'review-cleared') cleared += 1;
    else none += 1;
  }
  return { open, cleared, none };
}

function viewWorkbench(state: Workspace): WorkbenchView {
  const visible = visibleCases(state);
  const selectedCaseId =
    state.selectedCaseId !== null &&
    visible.some((row) => row.caseId === state.selectedCaseId)
      ? state.selectedCaseId
      : null;
  let emptyState: EmptyState = null;
  if (visible.length === 0) {
    switch (state.filter) {
      case 'all':
        emptyState = 'no-cases';
        break;
      case 'review':
        emptyState = 'no-review-matches';
        break;
      case 'eligible':
        emptyState = 'no-eligible-matches';
        break;
      default:
        emptyState = assertNever(state.filter);
    }
  }
  return {
    visibleCaseIds: visible.map((row) => row.caseId),
    visibleFinalUnits: visible.reduce((sum, row) => sum + row.finalUnits, 0),
    openReviewCount: statusCounts(state).open,
    selectedCaseId,
    emptyState,
  };
}

function pushIssue(issues: ImportIssue[], path: string, code: ImportCode): void {
  issues.push({ path, code });
}

function readInteger(
  value: unknown,
  path: string,
  minimum: number,
  maximum: number,
  issues: ImportIssue[],
): number | null {
  if (value === undefined) {
    pushIssue(issues, path, 'missing-field');
    return null;
  }
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    pushIssue(issues, path, 'invalid-type');
    return null;
  }
  if (!Number.isInteger(value)) {
    pushIssue(issues, path, 'not-integer');
    return null;
  }
  if (value < minimum || value > maximum) {
    pushIssue(issues, path, 'out-of-range');
    return null;
  }
  return value;
}

function parseWorkspaceImport(raw: unknown): ImportResult {
  if (!isRecord(raw)) {
    return { ok: false, errors: [{ path: '$', code: 'not-object' }] };
  }
  const issues: ImportIssue[] = [];
  const formatValue = raw.format;
  if (formatValue === undefined) {
    pushIssue(issues, 'format', 'missing-field');
  } else if (typeof formatValue !== 'string') {
    pushIssue(issues, 'format', 'invalid-type');
  } else if (formatValue !== 'larkspur-workbench') {
    pushIssue(issues, 'format', 'unknown-format');
  }

  let version: 1 | 2 = 2;
  const versionValue = raw.version;
  if (versionValue === undefined) {
    pushIssue(issues, 'version', 'missing-field');
  } else if (typeof versionValue !== 'number' || !Number.isFinite(versionValue)) {
    pushIssue(issues, 'version', 'invalid-type');
  } else if (!Number.isInteger(versionValue)) {
    pushIssue(issues, 'version', 'not-integer');
  } else if (versionValue !== 1 && versionValue !== 2) {
    pushIssue(issues, 'version', 'unsupported-version');
  } else {
    version = versionValue;
  }
  if (issues.length > 0) return { ok: false, errors: issues };

  let workspaceId = '';
  const workspaceIdValue = raw.workspaceId;
  if (workspaceIdValue === undefined) {
    pushIssue(issues, 'workspaceId', 'missing-field');
  } else if (typeof workspaceIdValue !== 'string') {
    pushIssue(issues, 'workspaceId', 'invalid-type');
  } else if (!WORKSPACE_ID_PATTERN.test(workspaceIdValue)) {
    pushIssue(issues, 'workspaceId', 'invalid-id');
  } else {
    workspaceId = workspaceIdValue;
  }

  let basisId: BasisId = 'larkspur-a';
  const basisValue = raw.basisId;
  if (basisValue === undefined) {
    pushIssue(issues, 'basisId', 'missing-field');
  } else if (typeof basisValue !== 'string') {
    pushIssue(issues, 'basisId', 'invalid-type');
  } else if (basisValue !== 'larkspur-a' && basisValue !== 'larkspur-b') {
    pushIssue(issues, 'basisId', 'invalid-option');
  } else {
    basisId = basisValue;
  }

  let filter: CaseFilter = 'all';
  if (version === 2) {
    const filterValue = raw.filter;
    if (filterValue === undefined) {
      pushIssue(issues, 'filter', 'missing-field');
    } else if (typeof filterValue !== 'string') {
      pushIssue(issues, 'filter', 'invalid-type');
    } else if (
      filterValue !== 'all' &&
      filterValue !== 'review' &&
      filterValue !== 'eligible'
    ) {
      pushIssue(issues, 'filter', 'invalid-option');
    } else {
      filter = filterValue;
    }
  }

  const parsedCases: WorkbenchCase[] = [];
  const caseIds = new Set<string>();
  const caseHasReview = new Map<string, boolean>();
  const rawCases = raw.cases;
  if (rawCases === undefined) {
    pushIssue(issues, 'cases', 'missing-field');
  } else if (!Array.isArray(rawCases)) {
    pushIssue(issues, 'cases', 'invalid-type');
  } else {
    for (let index = 0; index < rawCases.length; index += 1) {
      const row: unknown = rawCases[index];
      if (!isRecord(row)) {
        pushIssue(issues, `cases.${index}`, 'not-object');
        continue;
      }
      const before = issues.length;

      let caseId: string | null = null;
      const caseIdValue = row.caseId;
      if (caseIdValue === undefined) {
        pushIssue(issues, `cases.${index}.caseId`, 'missing-field');
      } else if (typeof caseIdValue !== 'string') {
        pushIssue(issues, `cases.${index}.caseId`, 'invalid-type');
      } else if (!CASE_ID_PATTERN.test(caseIdValue)) {
        pushIssue(issues, `cases.${index}.caseId`, 'invalid-id');
      } else if (caseIds.has(caseIdValue)) {
        pushIssue(issues, `cases.${index}.caseId`, 'duplicate-id');
      } else {
        caseId = caseIdValue;
        caseIds.add(caseIdValue);
      }

      let retirementTag: RetirementTag | null = null;
      const tagValue = row.retirementTag;
      if (tagValue === undefined) {
        pushIssue(issues, `cases.${index}.retirementTag`, 'missing-field');
      } else if (typeof tagValue !== 'string') {
        pushIssue(issues, `cases.${index}.retirementTag`, 'invalid-type');
      } else if (!isRetirementTag(tagValue)) {
        pushIssue(issues, `cases.${index}.retirementTag`, 'invalid-option');
      } else {
        retirementTag = tagValue;
      }

      const annualUnits = readInteger(
        row.annualUnits,
        `cases.${index}.annualUnits`,
        0,
        2000,
        issues,
      );
      const presentValueUnits = readInteger(
        row.presentValueUnits,
        `cases.${index}.presentValueUnits`,
        0,
        20000,
        issues,
      );
      const finalUnits = readInteger(
        row.finalUnits,
        `cases.${index}.finalUnits`,
        0,
        10000,
        issues,
      );

      const reviewReasons: ReviewReason[] = [];
      let hasValidReviewReason = false;
      const reasonsValue = row.reviewReasons;
      if (reasonsValue === undefined) {
        pushIssue(issues, `cases.${index}.reviewReasons`, 'missing-field');
      } else if (!Array.isArray(reasonsValue)) {
        pushIssue(issues, `cases.${index}.reviewReasons`, 'invalid-type');
      } else {
        for (let reasonIndex = 0; reasonIndex < reasonsValue.length; reasonIndex += 1) {
          const reason: unknown = reasonsValue[reasonIndex];
          const reasonPath = `cases.${index}.reviewReasons.${reasonIndex}`;
          if (typeof reason !== 'string') {
            pushIssue(issues, reasonPath, 'invalid-type');
          } else if (!isReviewReason(reason)) {
            pushIssue(issues, reasonPath, 'invalid-option');
          } else {
            reviewReasons.push(reason);
            hasValidReviewReason = true;
          }
        }
      }

      if (caseId !== null) caseHasReview.set(caseId, hasValidReviewReason);

      const extraCaseKeys = Object.keys(row)
        .filter(
          (key) =>
            key !== 'caseId' &&
            key !== 'retirementTag' &&
            key !== 'annualUnits' &&
            key !== 'presentValueUnits' &&
            key !== 'finalUnits' &&
            key !== 'reviewReasons',
        )
        .sort();
      for (const key of extraCaseKeys) {
        pushIssue(issues, `cases.${index}.${key}`, 'unknown-key');
      }

      if (
        issues.length === before &&
        caseId !== null &&
        retirementTag !== null &&
        annualUnits !== null &&
        presentValueUnits !== null &&
        finalUnits !== null
      ) {
        parsedCases.push({
          caseId,
          retirementTag,
          annualUnits,
          presentValueUnits,
          finalUnits,
          reviewReasons,
        });
      }
    }
  }

  let selectedCaseId: string | null = null;
  const selectedValue = raw.selectedCaseId;
  if (selectedValue === undefined) {
    pushIssue(issues, 'selectedCaseId', 'missing-field');
  } else if (selectedValue === null) {
    selectedCaseId = null;
  } else if (typeof selectedValue !== 'string') {
    pushIssue(issues, 'selectedCaseId', 'invalid-type');
  } else if (!caseIds.has(selectedValue)) {
    pushIssue(issues, 'selectedCaseId', 'unknown-case');
  } else {
    selectedCaseId = selectedValue;
  }

  const clearedReviewIds: string[] = [];
  if (version === 2) {
    const clearedValue = raw.clearedReviewIds;
    if (clearedValue === undefined) {
      pushIssue(issues, 'clearedReviewIds', 'missing-field');
    } else if (!Array.isArray(clearedValue)) {
      pushIssue(issues, 'clearedReviewIds', 'invalid-type');
    } else {
      const seenCleared = new Set<string>();
      for (let index = 0; index < clearedValue.length; index += 1) {
        const id: unknown = clearedValue[index];
        const path = `clearedReviewIds.${index}`;
        if (typeof id !== 'string') {
          pushIssue(issues, path, 'invalid-type');
        } else if (!CASE_ID_PATTERN.test(id)) {
          pushIssue(issues, path, 'invalid-id');
        } else {
          const hasReview = caseHasReview.get(id);
          if (hasReview === undefined) {
            pushIssue(issues, path, 'unknown-case');
          } else if (!hasReview) {
            pushIssue(issues, path, 'invalid-option');
          } else if (seenCleared.has(id)) {
            pushIssue(issues, path, 'duplicate-id');
          } else {
            seenCleared.add(id);
            clearedReviewIds.push(id);
          }
        }
      }
    }
  }

  const knownTopKeys =
    version === 1
      ? new Set(['format', 'version', 'workspaceId', 'basisId', 'selectedCaseId', 'cases'])
      : new Set([
          'format',
          'version',
          'workspaceId',
          'basisId',
          'selectedCaseId',
          'filter',
          'cases',
          'clearedReviewIds',
        ]);
  const extraTopKeys = Object.keys(raw)
    .filter((key) => !knownTopKeys.has(key))
    .sort();
  for (const key of extraTopKeys) pushIssue(issues, key, 'unknown-key');

  if (issues.length > 0) return { ok: false, errors: issues };
  return {
    ok: true,
    migratedFrom: version === 1 ? 1 : null,
    workspace: {
      format: 'larkspur-workbench',
      version: 2,
      workspaceId,
      basisId,
      selectedCaseId,
      filter,
      cases: parsedCases,
      clearedReviewIds,
    },
  };
}

function serializeWorkspace(state: Workspace): string {
  return JSON.stringify({
    format: state.format,
    version: state.version,
    workspaceId: state.workspaceId,
    basisId: state.basisId,
    selectedCaseId: state.selectedCaseId,
    filter: state.filter,
    cases: state.cases.map((row) => ({
      caseId: row.caseId,
      retirementTag: row.retirementTag,
      annualUnits: row.annualUnits,
      presentValueUnits: row.presentValueUnits,
      finalUnits: row.finalUnits,
      reviewReasons: [...row.reviewReasons],
    })),
    clearedReviewIds: [...state.clearedReviewIds],
  });
}

const SAMPLE_WORKSPACE: Workspace = {
  format: 'larkspur-workbench',
  version: 2,
  workspaceId: 'larkspur-demo-2026-12-18',
  basisId: 'larkspur-a',
  selectedCaseId: 'LK-102',
  filter: 'all',
  cases: [
    {
      caseId: 'LK-101',
      retirementTag: 'normal',
      annualUnits: 560,
      presentValueUnits: 5600,
      finalUnits: 250,
      reviewReasons: [],
    },
    {
      caseId: 'LK-102',
      retirementTag: 'early',
      annualUnits: 258,
      presentValueUnits: 2580,
      finalUnits: 250,
      reviewReasons: ['low-service'],
    },
    {
      caseId: 'LK-103',
      retirementTag: 'deferred',
      annualUnits: 210,
      presentValueUnits: 2100,
      finalUnits: 120,
      reviewReasons: [],
    },
    {
      caseId: 'LK-104',
      retirementTag: 'early',
      annualUnits: 252,
      presentValueUnits: 2520,
      finalUnits: 250,
      reviewReasons: [],
    },
    {
      caseId: 'LK-105',
      retirementTag: 'not-eligible',
      annualUnits: 0,
      presentValueUnits: 0,
      finalUnits: 0,
      reviewReasons: ['manual-review'],
    },
    {
      caseId: 'LK-106',
      retirementTag: 'normal',
      annualUnits: 180,
      presentValueUnits: 1800,
      finalUnits: 250,
      reviewReasons: ['manual-review', 'low-service'],
    },
  ],
  clearedReviewIds: [],
};

const RAW_V1_IMPORT: unknown = {
  format: 'larkspur-workbench',
  version: 1,
  workspaceId: 'legacy-demo',
  basisId: 'larkspur-b',
  selectedCaseId: 'LK-102',
  cases: [
    {
      caseId: 'LK-101',
      retirementTag: 'normal',
      annualUnits: 560,
      presentValueUnits: 5600,
      finalUnits: 250,
      reviewReasons: [],
    },
    {
      caseId: 'LK-102',
      retirementTag: 'early',
      annualUnits: 258,
      presentValueUnits: 2580,
      finalUnits: 250,
      reviewReasons: ['low-service'],
    },
    {
      caseId: 'LK-103',
      retirementTag: 'deferred',
      annualUnits: 210,
      presentValueUnits: 2100,
      finalUnits: 120,
      reviewReasons: [],
    },
  ],
};

const RAW_INVALID_IMPORT: unknown = {
  format: 'larkspur-workbench',
  version: 2,
  workspaceId: '',
  basisId: 'larkspur-a',
  filter: 'review',
  cases: [
    {
      caseId: 'LK-101',
      retirementTag: 'normal',
      annualUnits: 560,
      presentValueUnits: 5600,
      finalUnits: 250,
      reviewReasons: [],
    },
    {
      caseId: 'LK-102',
      retirementTag: 'early',
      annualUnits: 258,
      presentValueUnits: 2580,
      finalUnits: 250,
      reviewReasons: ['low-service'],
      extra: true,
    },
    {
      caseId: 'LK-102',
      retirementTag: 'unknown',
      annualUnits: 258,
      presentValueUnits: 2580,
      finalUnits: 250,
      reviewReasons: [],
    },
  ],
  selectedCaseId: 'LK-102',
  clearedReviewIds: ['LK-102', 'LK-102', 'LK-999'],
  extra: 1,
};

function freezeWorkspace(state: Workspace): Workspace {
  return Object.freeze({
    ...state,
    cases: Object.freeze(
      state.cases.map((row) =>
        Object.freeze({ ...row, reviewReasons: Object.freeze([...row.reviewReasons]) }),
      ),
    ),
    clearedReviewIds: Object.freeze([...state.clearedReviewIds]),
  });
}

describe('C06 reference solution', () => {
  it('derives the sample workspace counts and checks the model invariants', () => {
    expect(SAMPLE_WORKSPACE.format).toBe('larkspur-workbench');
    expect(SAMPLE_WORKSPACE.version).toBe(2);
    expect(SAMPLE_WORKSPACE.workspaceId).toBe('larkspur-demo-2026-12-18');
    expect(SAMPLE_WORKSPACE.cases).toHaveLength(6);
    expect(new Set(SAMPLE_WORKSPACE.cases.map((row) => row.caseId)).size).toBe(6);
    expect(SAMPLE_WORKSPACE.cases.map((row) => row.caseId)).toEqual([
      'LK-101',
      'LK-102',
      'LK-103',
      'LK-104',
      'LK-105',
      'LK-106',
    ]);
    expect(
      SAMPLE_WORKSPACE.cases.reduce((total, row) => total + row.reviewReasons.length, 0),
    ).toBe(4);
    expect(SAMPLE_WORKSPACE.cases.filter((row) => row.reviewReasons.length > 0)).toHaveLength(3);
    expect(SAMPLE_WORKSPACE.cases.filter((row) => row.retirementTag === 'not-eligible')).toHaveLength(
      1,
    );
    expect(SAMPLE_WORKSPACE.clearedReviewIds).toEqual([]);
    expect(SAMPLE_WORKSPACE.selectedCaseId).toBe('LK-102');
    expect(SAMPLE_WORKSPACE.filter).toBe('all');
    for (const row of SAMPLE_WORKSPACE.cases) {
      expect(row.caseId).toMatch(CASE_ID_PATTERN);
      expect(Number.isInteger(row.annualUnits)).toBe(true);
      expect(Number.isInteger(row.presentValueUnits)).toBe(true);
      expect(Number.isInteger(row.finalUnits)).toBe(true);
      expect(row.annualUnits).toBeGreaterThanOrEqual(0);
      expect(row.finalUnits).toBeGreaterThanOrEqual(0);
      expect(row.reviewReasons.every((reason) => isReviewReason(reason))).toBe(true);
    }
    expect(SAMPLE_WORKSPACE.cases.reduce((total, row) => total + row.annualUnits, 0)).toBe(1460);
    expect(SAMPLE_WORKSPACE.cases.reduce((total, row) => total + row.presentValueUnits, 0)).toBe(
      14600,
    );
  });

  it('filters cases and keeps the selection visible through reducer actions', () => {
    const review = reduceWorkspace(SAMPLE_WORKSPACE, { kind: 'set-filter', filter: 'review' });
    expect(visibleCases(review).map((row) => row.caseId)).toEqual(['LK-102', 'LK-105', 'LK-106']);
    expect(review.selectedCaseId).toBe('LK-102');

    const cleared = reduceWorkspace(review, { kind: 'clear-review', caseId: 'LK-102' });
    expect(cleared.clearedReviewIds).toEqual(['LK-102']);
    expect(visibleCases(cleared).map((row) => row.caseId)).toEqual(['LK-105', 'LK-106']);
    expect(cleared.selectedCaseId).toBe('LK-105');

    const restored = reduceWorkspace(cleared, { kind: 'restore-review', caseId: 'LK-102' });
    expect(restored.clearedReviewIds).toEqual([]);
    expect(visibleCases(restored).map((row) => row.caseId)).toEqual([
      'LK-102',
      'LK-105',
      'LK-106',
    ]);
    expect(restored.selectedCaseId).toBe('LK-105');

    const eligible = reduceWorkspace(restored, { kind: 'set-filter', filter: 'eligible' });
    expect(visibleCases(eligible).map((row) => row.caseId)).toEqual([
      'LK-101',
      'LK-102',
      'LK-103',
      'LK-104',
      'LK-106',
    ]);
    expect(eligible.selectedCaseId).toBe('LK-101');

    const hiddenSelect = reduceWorkspace(eligible, {
      kind: 'select-case',
      caseId: 'LK-105',
    });
    expect(hiddenSelect).toBe(eligible);
    const unknownSelect = reduceWorkspace(eligible, {
      kind: 'select-case',
      caseId: 'LK-999',
    });
    expect(unknownSelect).toBe(eligible);
    expect(
      reduceWorkspace(eligible, { kind: 'select-case', caseId: 'LK-103' }).selectedCaseId,
    ).toBe('LK-103');
    expect(reduceWorkspace(eligible, { kind: 'select-case', caseId: null }).selectedCaseId).toBeNull();
    expect(
      reduceWorkspace(SAMPLE_WORKSPACE, { kind: 'select-basis', basisId: 'larkspur-b' }).basisId,
    ).toBe('larkspur-b');
  });

  it('reduces review actions without mutation and handles cleared and empty states', () => {
    const frozen = freezeWorkspace(SAMPLE_WORKSPACE);
    const review = reduceWorkspace(frozen, { kind: 'set-filter', filter: 'review' });
    const cleared = reduceWorkspace(review, { kind: 'clear-review', caseId: 'LK-102' });
    const again = reduceWorkspace(cleared, { kind: 'clear-review', caseId: 'LK-102' });
    expect(again).toBe(cleared);
    expect(reduceWorkspace(cleared, { kind: 'clear-review', caseId: 'LK-101' })).toBe(cleared);
    expect(reduceWorkspace(cleared, { kind: 'clear-review', caseId: 'LK-999' })).toBe(cleared);
    expect(reduceWorkspace(cleared, { kind: 'restore-review', caseId: 'LK-999' })).toBe(cleared);
    const noopRestore = reduceWorkspace(cleared, { kind: 'restore-review', caseId: 'LK-101' });
    expect(noopRestore).toBe(cleared);

    const clearedToEmpty = [
      'LK-102',
      'LK-105',
      'LK-106',
    ].reduce(
      (state, caseId) => reduceWorkspace(state, { kind: 'clear-review', caseId }),
      review,
    );
    expect(clearedToEmpty.clearedReviewIds).toEqual(['LK-102', 'LK-105', 'LK-106']);
    expect(visibleCases(clearedToEmpty)).toEqual([]);
    expect(clearedToEmpty.selectedCaseId).toBeNull();
    expect(viewWorkbench(clearedToEmpty)).toEqual({
      visibleCaseIds: [],
      visibleFinalUnits: 0,
      openReviewCount: 0,
      selectedCaseId: null,
      emptyState: 'no-review-matches',
    });
    expect(statusCounts(clearedToEmpty)).toEqual({ open: 0, cleared: 3, none: 3 });

    const clearUnderAll = reduceWorkspace(frozen, { kind: 'clear-review', caseId: 'LK-102' });
    expect(clearUnderAll.selectedCaseId).toBe('LK-102');
    expect(clearUnderAll.clearedReviewIds).toEqual(['LK-102']);
    expect(statusCounts(clearUnderAll)).toEqual({ open: 2, cleared: 1, none: 3 });

    const repeated = reduceWorkspace(clearedToEmpty, { kind: 'restore-review', caseId: 'LK-105' });
    expect(repeated.clearedReviewIds).toEqual(['LK-102', 'LK-106']);
    expect(frozen.clearedReviewIds).toEqual([]);
    expect(frozen.cases[1]?.reviewReasons).toEqual(['low-service']);
  });

  it('rejects RAW_INVALID_IMPORT with every independent issue in order', () => {
    const result = parseWorkspaceImport(RAW_INVALID_IMPORT);
    expect(result.ok).toBe(false);
    if (result.ok) throw new Error('the invalid sample must fail');
    expect(result.errors).toHaveLength(7);
    expect(result.errors).toEqual([
      { path: 'workspaceId', code: 'invalid-id' },
      { path: 'cases.1.extra', code: 'unknown-key' },
      { path: 'cases.2.caseId', code: 'duplicate-id' },
      { path: 'cases.2.retirementTag', code: 'invalid-option' },
      { path: 'clearedReviewIds.1', code: 'duplicate-id' },
      { path: 'clearedReviewIds.2', code: 'unknown-case' },
      { path: 'extra', code: 'unknown-key' },
    ]);
    expect(parseWorkspaceImport(null)).toEqual({
      ok: false,
      errors: [{ path: '$', code: 'not-object' }],
    });
    expect(parseWorkspaceImport([])).toEqual({
      ok: false,
      errors: [{ path: '$', code: 'not-object' }],
    });
    expect(parseWorkspaceImport({ format: 'other', version: 2 })).toEqual({
      ok: false,
      errors: [{ path: 'format', code: 'unknown-format' }],
    });
    expect(parseWorkspaceImport({ format: 'larkspur-workbench', version: 3 })).toEqual({
      ok: false,
      errors: [{ path: 'version', code: 'unsupported-version' }],
    });
    expect(parseWorkspaceImport(new Date(0))).toEqual({
      ok: false,
      errors: [{ path: '$', code: 'not-object' }],
    });
    expect(parseWorkspaceImport(new Map())).toEqual({
      ok: false,
      errors: [{ path: '$', code: 'not-object' }],
    });
    expect(parseWorkspaceImport({})).toEqual({
      ok: false,
      errors: [
        { path: 'format', code: 'missing-field' },
        { path: 'version', code: 'missing-field' },
      ],
    });
    expect(parseWorkspaceImport({ format: 1, version: '2' })).toEqual({
      ok: false,
      errors: [
        { path: 'format', code: 'invalid-type' },
        { path: 'version', code: 'invalid-type' },
      ],
    });
    expect(parseWorkspaceImport({ format: 'larkspur-workbench', version: 1.5 })).toEqual({
      ok: false,
      errors: [{ path: 'version', code: 'not-integer' }],
    });
    expect(parseWorkspaceImport({ format: 'larkspur-workbench', version: 2 })).toEqual({
      ok: false,
      errors: [
        { path: 'workspaceId', code: 'missing-field' },
        { path: 'basisId', code: 'missing-field' },
        { path: 'filter', code: 'missing-field' },
        { path: 'cases', code: 'missing-field' },
        { path: 'selectedCaseId', code: 'missing-field' },
        { path: 'clearedReviewIds', code: 'missing-field' },
      ],
    });
    expect(
      parseWorkspaceImport({
        format: 'larkspur-workbench',
        version: 2,
        workspaceId: 'missing-row',
        basisId: 'larkspur-a',
        filter: 'all',
        cases: [
          {
            caseId: 'LK-201',
            retirementTag: 'normal',
            presentValueUnits: 0,
            reviewReasons: [],
          },
        ],
        selectedCaseId: null,
        clearedReviewIds: [],
      }),
    ).toEqual({
      ok: false,
      errors: [
        { path: 'cases.0.annualUnits', code: 'missing-field' },
        { path: 'cases.0.finalUnits', code: 'missing-field' },
      ],
    });
    expect(
      parseWorkspaceImport({
        format: 'larkspur-workbench',
        version: 2,
        workspaceId: 42,
        basisId: 'wrong-basis',
        filter: 9,
        cases: [
          {
            caseId: 'LK-102',
            retirementTag: 'early',
            annualUnits: -1,
            presentValueUnits: 20001,
            finalUnits: 1.5,
            reviewReasons: ['not-a-reason', 7],
            zeta: true,
            alpha: true,
          },
        ],
        selectedCaseId: 5,
        clearedReviewIds: [5],
        zExtra: true,
        aExtra: true,
      }),
    ).toEqual({
      ok: false,
      errors: [
        { path: 'workspaceId', code: 'invalid-type' },
        { path: 'basisId', code: 'invalid-option' },
        { path: 'filter', code: 'invalid-type' },
        { path: 'cases.0.annualUnits', code: 'out-of-range' },
        { path: 'cases.0.presentValueUnits', code: 'out-of-range' },
        { path: 'cases.0.finalUnits', code: 'not-integer' },
        { path: 'cases.0.reviewReasons.0', code: 'invalid-option' },
        { path: 'cases.0.reviewReasons.1', code: 'invalid-type' },
        { path: 'cases.0.alpha', code: 'unknown-key' },
        { path: 'cases.0.zeta', code: 'unknown-key' },
        { path: 'selectedCaseId', code: 'invalid-type' },
        { path: 'clearedReviewIds.0', code: 'invalid-type' },
        { path: 'aExtra', code: 'unknown-key' },
        { path: 'zExtra', code: 'unknown-key' },
      ],
    });
    expect(
      parseWorkspaceImport({
        ...SAMPLE_WORKSPACE,
        cases: [
          { ...SAMPLE_WORKSPACE.cases[1], reviewReasons: ['bogus'] },
          { ...SAMPLE_WORKSPACE.cases[1] },
        ],
        selectedCaseId: 'LK-102',
        clearedReviewIds: ['LK-102'],
      }),
    ).toEqual({
      ok: false,
      errors: [
        { path: 'cases.0.reviewReasons.0', code: 'invalid-option' },
        { path: 'cases.1.caseId', code: 'duplicate-id' },
        { path: 'clearedReviewIds.0', code: 'invalid-option' },
      ],
    });
    expect(
      parseWorkspaceImport({
        ...SAMPLE_WORKSPACE,
        cases: [
          { ...SAMPLE_WORKSPACE.cases[1], finalUnits: 10001, reviewReasons: ['low-service'] },
          { ...SAMPLE_WORKSPACE.cases[1] },
        ],
        selectedCaseId: 'LK-102',
        clearedReviewIds: ['LK-102', 'LK-102'],
      }),
    ).toEqual({
      ok: false,
      errors: [
        { path: 'cases.0.finalUnits', code: 'out-of-range' },
        { path: 'cases.1.caseId', code: 'duplicate-id' },
        { path: 'clearedReviewIds.1', code: 'duplicate-id' },
      ],
    });
  });

  it('migrates version 1, validates references and round-trips version 2', () => {
    const migrated = parseWorkspaceImport(RAW_V1_IMPORT);
    expect(migrated.ok).toBe(true);
    if (!migrated.ok) throw new Error('the version 1 sample must migrate');
    expect(migrated.migratedFrom).toBe(1);
    expect(migrated.workspace.version).toBe(2);
    expect(migrated.workspace.filter).toBe('all');
    expect(migrated.workspace.clearedReviewIds).toEqual([]);
    expect(migrated.workspace.cases).toHaveLength(3);
    expect(migrated.workspace.workspaceId).toBe('legacy-demo');
    expect(migrated.workspace.basisId).toBe('larkspur-b');
    expect(migrated.workspace.selectedCaseId).toBe('LK-102');
    expect(migrated.workspace.cases.map((row) => row.caseId)).toEqual([
      'LK-101',
      'LK-102',
      'LK-103',
    ]);
    const reexported = serializeWorkspace(migrated.workspace);
    const parsed = parseWorkspaceImport(JSON.parse(reexported) as unknown);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) throw new Error('the exported workspace must parse');
    expect(parsed.migratedFrom).toBeNull();
    expect(parsed.workspace).toEqual(migrated.workspace);
    expect(JSON.parse(reexported)).toEqual(migrated.workspace);

    const v1UnknownField = parseWorkspaceImport({
      ...(RAW_V1_IMPORT as Record<string, unknown>),
      filter: 'all',
    });
    expect(v1UnknownField).toEqual({
      ok: false,
      errors: [{ path: 'filter', code: 'unknown-key' }],
    });
    const clearedWithoutReview = parseWorkspaceImport({
      ...SAMPLE_WORKSPACE,
      clearedReviewIds: ['LK-101'],
    });
    expect(clearedWithoutReview).toEqual({
      ok: false,
      errors: [{ path: 'clearedReviewIds.0', code: 'invalid-option' }],
    });
    const badSelected = parseWorkspaceImport({
      ...SAMPLE_WORKSPACE,
      selectedCaseId: 'LK-999',
    });
    expect(badSelected).toEqual({
      ok: false,
      errors: [{ path: 'selectedCaseId', code: 'unknown-case' }],
    });
    const duplicateRows = parseWorkspaceImport({
      ...SAMPLE_WORKSPACE,
      cases: [SAMPLE_WORKSPACE.cases[0], SAMPLE_WORKSPACE.cases[0]],
      selectedCaseId: null,
    });
    expect(duplicateRows).toEqual({
      ok: false,
      errors: [{ path: 'cases.1.caseId', code: 'duplicate-id' }],
    });
    const duplicateReasons = parseWorkspaceImport({
      ...SAMPLE_WORKSPACE,
      cases: SAMPLE_WORKSPACE.cases.map((row) =>
        row.caseId === 'LK-102'
          ? { ...row, reviewReasons: ['low-service', 'low-service'] }
          : { ...row },
      ),
    });
    expect(duplicateReasons.ok).toBe(true);
    if (!duplicateReasons.ok) throw new Error('duplicate review reasons must be accepted');
    expect(duplicateReasons.migratedFrom).toBeNull();
    expect(duplicateReasons.workspace.cases[1]?.reviewReasons).toEqual([
      'low-service',
      'low-service',
    ]);
  });

  it('derives the view model, review-visible units and filtered statuses', () => {
    expect(viewWorkbench(SAMPLE_WORKSPACE)).toEqual({
      visibleCaseIds: ['LK-101', 'LK-102', 'LK-103', 'LK-104', 'LK-105', 'LK-106'],
      visibleFinalUnits: 1120,
      openReviewCount: 3,
      selectedCaseId: 'LK-102',
      emptyState: null,
    });
    const review = reduceWorkspace(SAMPLE_WORKSPACE, { kind: 'set-filter', filter: 'review' });
    expect(viewWorkbench(review)).toEqual({
      visibleCaseIds: ['LK-102', 'LK-105', 'LK-106'],
      visibleFinalUnits: 500,
      openReviewCount: 3,
      selectedCaseId: 'LK-102',
      emptyState: null,
    });
    const cleared = reduceWorkspace(review, { kind: 'clear-review', caseId: 'LK-102' });
    expect(viewWorkbench(cleared)).toEqual({
      visibleCaseIds: ['LK-105', 'LK-106'],
      visibleFinalUnits: 250,
      openReviewCount: 2,
      selectedCaseId: 'LK-105',
      emptyState: null,
    });
    expect(statusCounts(cleared)).toEqual({ open: 2, cleared: 1, none: 3 });
    expect(caseStatus(SAMPLE_WORKSPACE.cases[0]!, SAMPLE_WORKSPACE.clearedReviewIds)).toBe(
      'no-review',
    );
    expect(caseStatus(SAMPLE_WORKSPACE.cases[1]!, SAMPLE_WORKSPACE.clearedReviewIds)).toBe(
      'review-open',
    );
    expect(caseStatus(cleared.cases[1]!, cleared.clearedReviewIds)).toBe('review-cleared');
    const eligible = reduceWorkspace(SAMPLE_WORKSPACE, { kind: 'set-filter', filter: 'eligible' });
    expect(viewWorkbench(eligible).visibleCaseIds).toEqual([
      'LK-101',
      'LK-102',
      'LK-103',
      'LK-104',
      'LK-106',
    ]);
    expect(viewWorkbench(eligible).visibleFinalUnits).toBe(1120);
    const emptyWorkspace: Workspace = { ...SAMPLE_WORKSPACE, cases: [], selectedCaseId: null };
    expect(viewWorkbench(emptyWorkspace).emptyState).toBe('no-cases');
    expect(
      viewWorkbench({
        ...emptyWorkspace,
        filter: 'eligible',
      }).emptyState,
    ).toBe('no-eligible-matches');
    expect(
      viewWorkbench({
        ...emptyWorkspace,
        filter: 'review',
      }).emptyState,
    ).toBe('no-review-matches');
  });

  it('serializes canonical exports deterministically and derives the final totals', () => {
    const totalFinalUnits = SAMPLE_WORKSPACE.cases.reduce((sum, row) => sum + row.finalUnits, 0);
    expect(totalFinalUnits).toBe(1120);
    const frozen = freezeWorkspace(SAMPLE_WORKSPACE);
    const serialized = serializeWorkspace(frozen);
    expect(serialized).toBe(serializeWorkspace(SAMPLE_WORKSPACE));
    expect(serialized.length).toBe(980);
    expect(serialized).toContain('"format":"larkspur-workbench","version":2,');
    expect(serialized).not.toContain('\n');
    expect(JSON.parse(serialized)).toEqual(SAMPLE_WORKSPACE);
    const parsed = parseWorkspaceImport(JSON.parse(serialized) as unknown);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) throw new Error('the canonical export must parse');
    expect(parsed.migratedFrom).toBeNull();
    expect(parsed.workspace).toEqual(SAMPLE_WORKSPACE);
    expect(Object.isFrozen(frozen.cases)).toBe(true);
  });
});
