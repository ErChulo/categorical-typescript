import { describe, expect, it } from 'vitest';
import { checkExerciseAnswers, mismatchReason, type ExerciseGradingSpec } from './exercise.ts';

const grading: ExerciseGradingSpec = {
  steps: [
    { accepts: ['mkdir -p practice/03', 'mkdir --parents practice/03'] },
    { accepts: ['cd practice/03', 'cd ./practice/03'] },
    { accepts: ['touch notes.txt', 'touch ./notes.txt'] },
    { accepts: ['ls', 'ls -1', 'ls -a'] },
  ],
};

const answer = 'mkdir -p practice/03\ncd practice/03\ntouch notes.txt\nls';

describe('exercise check', () => {
  it('passes the exact answer', () => {
    const check = checkExerciseAnswers(grading, answer);
    expect(check.passed).toBe(true);
    expect(check.expected).toBe(4);
    expect(check.submitted).toBe(4);
    expect(check.findings.map((finding) => finding.code)).toEqual(['match', 'match', 'match', 'match']);
    expect(check.missing).toEqual([]);
  });

  it('passes a listed alternative and ignores comments, blank lines and trailing spaces', () => {
    const text = '# step 1\nmkdir --parents practice/03\n\ncd ./practice/03   \ntouch "notes.txt"\nls -a  # list\n';
    expect(checkExerciseAnswers(grading, text).passed).toBe(true);
  });

  it('fails a wrong command on its own line', () => {
    const check = checkExerciseAnswers(grading, 'mkdir -p practice/03\ncd practice/3\ntouch notes.txt\nls');
    expect(check.passed).toBe(false);
    expect(check.findings[1]).toEqual({ line: 2, step: 2, code: 'mismatch' });
  });

  it('fails an extra line', () => {
    const check = checkExerciseAnswers(grading, `${answer}\npwd`);
    expect(check.passed).toBe(false);
    expect(check.findings.at(-1)).toEqual({ line: 5, step: 5, code: 'unexpected' });
  });

  it('names the step that no line covers', () => {
    const check = checkExerciseAnswers(grading, 'mkdir -p practice/03\ncd practice/03\ntouch notes.txt');
    expect(check.passed).toBe(false);
    expect(check.submitted).toBe(3);
    expect(check.missing).toEqual([4]);
  });

  it('fails an unclosed quote and keeps its diagnostic', () => {
    const check = checkExerciseAnswers(grading, 'mkdir -p practice/03\ncd practice/03\ntouch "notes.txt\nls');
    expect(check.passed).toBe(false);
    expect(check.diagnostics).toEqual([{ line: 3, column: 7, code: 'unclosed-quote' }]);
  });

  it('does not accept a different command name in another case', () => {
    expect(checkExerciseAnswers(grading, 'MKDIR -p practice/03\ncd practice/03\ntouch notes.txt\nls').passed).toBe(false);
  });

  it('accepts a quoted or escaped command name when the words match', () => {
    const quoted = checkExerciseAnswers(grading, '"mkdir" -p practice/03\ncd practice/03\ntouch notes.txt\nls');
    expect(quoted.passed).toBe(true);

    const escaped = checkExerciseAnswers(grading, 'mk\\dir -p practice/03\ncd practice/03\ntouch notes.txt\nls');
    expect(escaped.passed).toBe(true);
  });

  it('fails a line with an empty command name', () => {
    const check = checkExerciseAnswers(grading, '""\ncd practice/03\ntouch notes.txt\nls');
    expect(check.passed).toBe(false);
    expect(check.findings[0]).toEqual({ line: 1, step: 1, code: 'empty-command' });
  });

  it('still passes a quoted argument', () => {
    const text = 'mkdir -p "practice/03"\ncd practice/03\ntouch notes.txt\nls';
    expect(checkExerciseAnswers(grading, text).passed).toBe(true);
  });

  it('gives the same verdict on a second call', () => {
    const text = 'mkdir -p practice/03\ncd practice/03\ntouch notes.txt\nls';
    expect(checkExerciseAnswers(grading, text)).toEqual(checkExerciseAnswers(grading, text));
  });

  it('does not pass an empty answer', () => {
    const check = checkExerciseAnswers(grading, '# one command per line\n');
    expect(check.passed).toBe(false);
    expect(check.submitted).toBe(0);
    expect(check.missing).toEqual([1, 2, 3, 4]);
  });

  it('keeps the meaning of quotes and backslashes', () => {
    const passes = (accepted: string, text: string): boolean =>
      checkExerciseAnswers({ steps: [{ accepts: [accepted] }] }, text).passed;
    expect(passes('cd ~', 'cd "~"')).toBe(false);
    expect(passes('ls *.ts', 'ls "*.ts"')).toBe(false);
    expect(passes('echo ab', 'echo "a\\b"')).toBe(false);
    expect(passes('git add .', 'git add "."')).toBe(true);
    expect(passes('cd ~', 'cd ~')).toBe(true);
    expect(passes('ls *.ts', 'ls *.ts')).toBe(true);
  });
});

describe('mismatchReason', () => {
  const grading = { steps: [{ accepts: ['mkdir -p rules/2026', 'mkdir rules'] }] };
  it.each([
    ['touch rules', 'command'],
    ['mkdir', 'missing-word'],
    ['mkdir -p rules/2026 other', 'extra-word'],
    ['mkdir -p rules/2025', 'word'],
  ])('%s gives %s', (text, reason) => {
    const finding = checkExerciseAnswers(grading, text).findings[0]!;
    expect(finding.code).toBe('mismatch');
    expect(mismatchReason(grading, text, finding)).toBe(reason);
  });
});

describe('equivalent commands (ADR 0031)', () => {
  const passes = (accepted: string, given: string): boolean =>
    checkExerciseAnswers({ steps: [{ accepts: [accepted] }] }, given).passed;

  it('accepts options in another order, joined or apart, and an equal path', () => {
    expect(passes('rm -r -f old', 'rm -fr ./old/')).toBe(true);
    expect(passes('mkdir -p rules/2026', 'mkdir rules/2026 -p')).toBe(true);
    expect(passes('ls -la', 'ls -a -l')).toBe(true);
  });

  it('keeps each difference that changes the work', () => {
    expect(passes('rm -r old', 'rm -rf old')).toBe(false);
    expect(passes('cp a b', 'cp b a')).toBe(false);
    expect(passes('ls *.ts', 'ls "*.ts"')).toBe(false);
    expect(passes('cd ~', 'cd "~"')).toBe(false);
    expect(passes('rm -- -x', 'rm ./-x')).toBe(false);
    expect(passes('rm -- -x', 'rm -x')).toBe(false);
  });
});
