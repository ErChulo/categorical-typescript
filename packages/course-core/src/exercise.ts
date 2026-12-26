/**
 * Deterministic check of an exercise answer, pure.
 *
 * The exercise carries its own accepted answers as data (`exercise.grading`). Each
 * accepted answer is one command line; the learner may use any listed form,
 * and the common commands also accept their options in another order. The check
 * compiles both sides with the same front end (`compileCommands`) and compares the word
 * lists in order, so the same text always gets the same verdict.
 *
 * This is a check, not a run: it says the commands have the shape the lesson asks for.
 * It does not say that a shell would accept every argument, and it changes no file.
 */

import {
  compileCommands,
  type CommandDiagnostic,
  type CompiledCommand,
} from './compiler.ts';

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

/** How a wrong line differs from the accepted line. It never gives the accepted text. */
export type MismatchReason = 'command' | 'missing-word' | 'extra-word' | 'word';

/** Compare one wrong line with the accepted form that has the most equal words. */
export function mismatchReason(
  grading: ExerciseGradingSpec,
  text: string,
  finding: ExerciseLineFinding,
): MismatchReason {
  const words = compileCommands(text).commands[finding.step - 1]?.words ?? [];
  const forms = (grading.steps[finding.step - 1]?.accepts ?? []).map((form) => commandOf(form).words);
  const sameName = forms.filter((form) => form[0] === words[0]);
  if (sameName.length === 0) return 'command';
  const shared = (form: readonly string[]): number => form.filter((word) => words.includes(word)).length;
  const closest = sameName.reduce((best, form) => (shared(form) > shared(best) ? form : best));
  if (words.length < closest.length) return 'missing-word';
  if (words.length > closest.length) return 'extra-word';
  return 'word';
}

/** Commands that accept their short options in any order, joined or apart, before `--`. */
const FREE_OPTIONS = new Set(['mkdir', 'touch', 'cp', 'mv', 'rm', 'ls', 'cat', 'wc']);

/**
 * One text for all the forms of a command that do the same work: `rm -r -f a/` is
 * `rm -fr ./a`. Each word keeps the marks of its live characters, so `ls "*.ts"` still
 * differs from `ls *.ts`.
 */
function canonicalCommand(command: CompiledCommand): string {
  const name = command.words[0] ?? '';
  const words = command.words.map((word, index) => ({
    text: word,
    live: (command.live ?? [])
      .filter((mark) => mark.startsWith(`${index}:`))
      .map((mark) => Number(mark.slice(mark.indexOf(':') + 1))),
  }));
  if (!FREE_OPTIONS.has(name)) return JSON.stringify(words);

  const end = words.findIndex((word) => word.text === '--');
  const isOption = (index: number): boolean =>
    index > 0 && (end === -1 || index < end) && /^-./.test(words[index]!.text);
  const options = new Set<string>();
  const operands: { text: string; live: number[] }[] = [];
  words.forEach((word, index) => {
    if (index === 0 || index === end) return;
    if (isOption(index)) {
      if (word.text.startsWith('--')) options.add(word.text);
      else for (const letter of word.text.slice(1)) options.add(`-${letter}`);
      return;
    }
    let { text, live } = word;
    if (text.length > 2 && text.startsWith('./')) {
      text = text.slice(2);
      live = live.map((position) => position - 2);
    }
    if (text.length > 1 && text.endsWith('/')) text = text.slice(0, -1);
    // Without its `./`, a name such as `-x` would be an option.
    operands.push(text.startsWith('-') && end === -1 ? word : { text, live });
  });
  return JSON.stringify([name, [...options].sort(), end !== -1, operands]);
}

function commandOf(answer: string): CompiledCommand {
  return compileCommands(answer).commands[0] ?? { line: 1, words: [] };
}

/** Compare a submitted text with the accepted answers. The result holds no clock. */
export function checkExerciseAnswers(grading: ExerciseGradingSpec, text: string): ExerciseCheck {
  const compiled = compileCommands(text);
  const accepted = grading.steps.map((step) => step.accepts.map(commandOf));

  const findings: ExerciseLineFinding[] = compiled.commands.map((command, index) => {
    const step = index + 1;
    if (index >= grading.steps.length) {
      return { line: command.line, step, code: 'unexpected' };
    }
    // A quote pair with no text gives an empty command name, which no accepted form holds.
    if (command.words.length === 0 || command.words[0] === '') {
      return { line: command.line, step, code: 'empty-command' };
    }
    const forms = accepted[index] ?? [];
    const matched = forms.some((form) => canonicalCommand(form) === canonicalCommand(command));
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
