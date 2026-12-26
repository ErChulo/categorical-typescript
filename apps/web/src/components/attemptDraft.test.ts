import { describe, expect, it } from 'vitest';
import { afterAttempt, readAttemptDraft, writeAttemptDraft } from './attemptDraft.ts';

const draft = { key: 'RUN-0001/A1', answers: { 'check-1': '42' }, evidence: ['Work.', ''], confirmed: ['check-1'] };

describe('attempt draft', () => {
  it('returns the answers and explanations of the same attempt', () => {
    expect(readAttemptDraft(writeAttemptDraft(draft)!, ['RUN-0001/A1'], 2)).toEqual(draft);
  });

  it('ignores a draft of another attempt, another shape or broken text', () => {
    const text = writeAttemptDraft(draft)!;
    expect(readAttemptDraft(text, ['RUN-0001/A2'], 2)).toBeNull();
    expect(readAttemptDraft(text, ['RUN-0001/A1'], 5)).toBeNull();
    expect(readAttemptDraft('{', ['RUN-0001/A1'], 2)).toBeNull();
    expect(readAttemptDraft(undefined, ['RUN-0001/A1'], 2)).toBeNull();
  });

  it('gives the draft of a failed attempt only to the attempt after it', () => {
    const at = '2026-12-25T08:00:00.000Z';
    const text = writeAttemptDraft({ ...draft, key: afterAttempt(at) })!;
    expect(readAttemptDraft(text, ['RUN-0001/A2', afterAttempt(at)], 2)?.answers).toEqual(draft.answers);
    expect(readAttemptDraft(text, ['RUN-0001/A2', afterAttempt('2026-12-25T09:00:00.000Z')], 2)).toBeNull();
  });

  it('refuses a text that the draft store would reject', () => {
    expect(writeAttemptDraft({ ...draft, evidence: ['"'.repeat(12_000)] })).toBeNull();
  });
});
