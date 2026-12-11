/**
 * Deterministic check of an exercise answer, pure.
 *
 * The exercise carries its own accepted answers as data (`exercise.grading`). Each
 * accepted answer is one command line; the learner may use any listed form. The check
 * compiles both sides with the same front end (`compileCommands`) and compares the word
 * lists in order, so the same text always gets the same verdict.
 *
 * This is a check, not a run: it says the commands have the shape the lesson asks for.
 * It does not say that a shell would accept every argument, and it changes no file.
 */

import { compileCommands, sameWords, type CommandDiagnostic } from './compiler.ts';

export interface ExerciseLineSpec {
  /** Every accepted form of this line, written in the exercise language. */
  readonly accepts: readonly string[];
}

export interface ExerciseGradingSpec {
  /** One entry per line, in the order the lesson asks for them. */
  readonly steps: readonly ExerciseLineSpec[];
}

export type ExerciseLineCode =
  | 'match'
  | 'mismatch'
  | 'unexpected'
  | 'quoted-command'
  | 'empty-command';

export interface ExerciseLineFinding {
  /** 1-based line in the submitted text. */
  readonly line: number;
  /** 1-based step in the accepted answer. */
  readonly step: number;
  readonly code: ExerciseLineCode;
}

export interface ExerciseCheck {
  readonly passed: boolean;
  /** Number of lines the accepted answer has. */
  readonly expected: number;
  /** Number of command lines the learner submitted, after blank and comment lines. */
  readonly submitted: number;
  readonly findings: readonly ExerciseLineFinding[];
  /** 1-based steps that no submitted line covers. */
  readonly missing: readonly number[];
  readonly diagnostics: readonly CommandDiagnostic[];
}

function wordsOf(answer: string): readonly string[] {
  return compileCommands(answer).commands[0]?.words ?? [];
}

/** Compare a submitted text with the accepted answers. The result holds no clock. */
export function checkExerciseAnswers(grading: ExerciseGradingSpec, text: string): ExerciseCheck {
  const compiled = compileCommands(text);
  const accepted = grading.steps.map((step) => step.accepts.map(wordsOf));

  const findings: ExerciseLineFinding[] = compiled.commands.map((command, index) => {
    const step = index + 1;
    if (index >= grading.steps.length) {
      return { line: command.line, step, code: 'unexpected' };
    }
    // A command name must be a plain word. `"mkdir"`, `mk\dir` and `""mkdir` run the same
    // command, but the editor shows something other than the command the lesson asks for.
    if (command.words.length === 0 || command.words[0] === '') {
      return { line: command.line, step, code: 'empty-command' };
    }
    if (command.firstWordQuoted) {
      return { line: command.line, step, code: 'quoted-command' };
    }
    const forms = accepted[index] ?? [];
    const matched = forms.some((words) => sameWords(words, command.words));
    return { line: command.line, step, code: matched ? 'match' : 'mismatch' };
  });

  const missing = grading.steps
    .map((_, index) => index + 1)
    .filter((step) => step > compiled.commands.length);

  const passed =
    grading.steps.length > 0 &&
    compiled.diagnostics.length === 0 &&
    compiled.commands.length === grading.steps.length &&
    findings.every((finding) => finding.code === 'match');

  return {
    passed,
    expected: grading.steps.length,
    submitted: compiled.commands.length,
    findings,
    missing,
    diagnostics: compiled.diagnostics,
  };
}
