/**
 * A compiler front end for the command language the exercises use, pure.
 *
 * The browser has no shell, so learner text is never executed. Instead the text goes
 * through the three compiler stages that do not need a machine: it is scanned into
 * words, every line becomes one command, and a defect becomes a diagnostic with a line
 * and a column. The grader in `exercise.ts` compares that output with the accepted
 * answers.
 *
 * The rules are the Bash word rules the course teaches, and nothing more:
 * - spaces and tabs separate words;
 * - `'...'` is literal, `"..."` keeps a backslash escape for a quote;
 * - a backslash outside quotes escapes the next character;
 * - `#` starts a comment only at the start of a word, so `echo a#b` keeps its word;
 * - a blank line or a comment line carries no command.
 *
 * Limits, stated so no caller over-claims: no variable expansion, no globbing, no
 * `$(...)`, no multi-line continuation. A word is compared as bytes, not as a path.
 *
 * `eval`, `new Function` and a script runner have no part in this module.
 */

export type CommandDiagnosticCode = 'unclosed-quote';

export interface CommandDiagnostic {
  /** 1-based line in the submitted text. */
  readonly line: number;
  /** 1-based column of the opening quote. */
  readonly column: number;
  readonly code: CommandDiagnosticCode;
}

export interface CompiledCommand {
  /** 1-based line the command starts on. */
  readonly line: number;
  /** The words after quote removal, in order. The first word is the command name. */
  readonly words: readonly string[];
  /**
   * True when a quote or a backslash formed part of the first word, as in `"mkdir"`, `mk\dir`
   * or `""mkdir`. The exercise check rejects these: the lesson asks for the command name as a
   * plain word, and a hidden name can look like a different command in the editor.
   */
  readonly firstWordQuoted: boolean;
}

export interface CompiledCommands {
  readonly commands: readonly CompiledCommand[];
  readonly diagnostics: readonly CommandDiagnostic[];
}

interface LineScan {
  readonly words: readonly string[];
  readonly diagnostic: CommandDiagnostic | null;
  readonly firstWordQuoted: boolean;
}

function scanLine(source: string, line: number): LineScan {
  const words: string[] = [];
  let word = '';
  let started = false;
  let quote: "'" | '"' | null = null;
  let quoteColumn = 0;
  let firstWordQuoted = false;
  let diagnostic: CommandDiagnostic | null = null;
  let index = 0;

  while (index < source.length) {
    const character = source[index] ?? '';

    if (quote === "'") {
      if (character === "'") quote = null;
      else word += character;
      index += 1;
      continue;
    }

    if (quote === '"') {
      if (character === '\\' && index + 1 < source.length) {
        word += source[index + 1] ?? '';
        index += 2;
        continue;
      }
      if (character === '"') quote = null;
      else word += character;
      index += 1;
      continue;
    }

    if (character === ' ' || character === '\t') {
      if (started) {
        words.push(word);
        word = '';
        started = false;
      }
      index += 1;
      continue;
    }

    // A comment starts only where a word would start. Inside `a#b` the `#` is literal.
    if (character === '#' && !started) break;

    if (character === "'" || character === '"') {
      quote = character;
      quoteColumn = index + 1;
      if (words.length === 0) firstWordQuoted = true;
      started = true;
      index += 1;
      continue;
    }

    if (character === '\\' && index + 1 < source.length) {
      if (words.length === 0) firstWordQuoted = true;
      word += source[index + 1] ?? '';
      started = true;
      index += 2;
      continue;
    }

    word += character;
    started = true;
    index += 1;
  }

  if (quote !== null) {
    diagnostic = { line, column: quoteColumn, code: 'unclosed-quote' };
  }
  if (started) words.push(word);

  return { words, diagnostic, firstWordQuoted: words.length > 0 && firstWordQuoted };
}

/** Scan text into commands. A blank line or a comment line adds no command. */
export function compileCommands(text: string): CompiledCommands {
  const commands: CompiledCommand[] = [];
  const diagnostics: CommandDiagnostic[] = [];

  text.split(/\r?\n/).forEach((source, position) => {
    const scan = scanLine(source, position + 1);
    if (scan.diagnostic !== null) diagnostics.push(scan.diagnostic);
    if (scan.words.length > 0) {
      commands.push({
        line: position + 1,
        words: scan.words,
        firstWordQuoted: scan.firstWordQuoted,
      });
    }
  });

  return { commands, diagnostics };
}

/** True when two word lists are equal, word for word. */
export function sameWords(left: readonly string[], right: readonly string[]): boolean {
  if (left.length !== right.length) return false;
  return left.every((word, index) => word === right[index]);
}
