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
 * - `'...'` is literal;
 * - inside `"..."` a backslash is an escape only before `$`, a backtick, `"` or `\`;
 *   before any other character the backslash stays;
 * - a backslash outside quotes escapes the next character;
 * - a quoted `~`, `*` or `>` is text, and an unquoted one is an instruction to the shell,
 *   so the word records which of its characters are live;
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
   * Positions, `word:character` from 0, that the shell would expand or read as an operator.
   * The field is absent when the command has none.
   */
  readonly live?: readonly string[];
}

export interface CompiledCommands {
  readonly commands: readonly CompiledCommand[];
  readonly diagnostics: readonly CommandDiagnostic[];
}

interface LineScan {
  readonly words: readonly string[];
  readonly live: readonly string[];
  readonly diagnostic: CommandDiagnostic | null;
}

/** Characters with a shell meaning when no quote protects them. A tilde has its own rule. */
const LIVE_UNQUOTED = '*?[{$`<>|&;()';
/** Characters that keep their shell meaning inside double quotes. */
const LIVE_IN_DOUBLE_QUOTES = '$`';
/** Characters that a backslash escapes inside double quotes. */
const ESCAPED_IN_DOUBLE_QUOTES = '$`"\\';

function scanLine(source: string, line: number): LineScan {
  const words: string[] = [];
  const live: string[] = [];
  let word = '';
  // A tilde is live only when no quote touches the text from it to the first slash.
  let openTilde = false;
  let started = false;
  let quote: "'" | '"' | null = null;
  let quoteColumn = 0;
  let diagnostic: CommandDiagnostic | null = null;
  let index = 0;

  const markLive = (): void => {
    live.push(`${words.length}:${word.length}`);
  };
  const closeTilde = (keep: boolean): void => {
    if (openTilde && keep) live.push(`${words.length}:0`);
    openTilde = false;
  };

  while (index < source.length) {
    const character = source[index] ?? '';

    if (quote === "'") {
      if (character === "'") quote = null;
      else word += character;
      index += 1;
      continue;
    }

    if (quote === '"') {
      const next = source[index + 1] ?? '';
      if (character === '\\' && next !== '' && ESCAPED_IN_DOUBLE_QUOTES.includes(next)) {
        word += next;
        index += 2;
        continue;
      }
      if (character === '"') quote = null;
      else {
        if (LIVE_IN_DOUBLE_QUOTES.includes(character)) markLive();
        word += character;
      }
      index += 1;
      continue;
    }

    if (character === ' ' || character === '\t') {
      if (started) {
        closeTilde(true);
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
      closeTilde(false);
      quote = character;
      quoteColumn = index + 1;
      started = true;
      index += 1;
      continue;
    }

    if (character === '\\' && index + 1 < source.length) {
      closeTilde(false);
      word += source[index + 1] ?? '';
      started = true;
      index += 2;
      continue;
    }

    if (character === '~' && !started) openTilde = true;
    if (character === '/') closeTilde(true);
    if (LIVE_UNQUOTED.includes(character)) markLive();
    word += character;
    started = true;
    index += 1;
  }

  if (quote !== null) {
    diagnostic = { line, column: quoteColumn, code: 'unclosed-quote' };
  }
  if (started) {
    closeTilde(true);
    words.push(word);
  }

  return { words, live: live.sort(), diagnostic };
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
        ...(scan.live.length > 0 ? { live: scan.live } : {}),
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

/** True when two commands have the same words and the shell reads each character alike. */
export function sameCommand(left: CompiledCommand, right: CompiledCommand): boolean {
  return sameWords(left.words, right.words) && sameWords(left.live ?? [], right.live ?? []);
}
