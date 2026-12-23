import { describe, expect, it } from 'vitest';
import { compileCommands, sameCommand, sameWords } from './compiler.ts';

describe('command compiler', () => {
  it('splits a line into words and keeps the line number', () => {
    const result = compileCommands('mkdir -p practice/03');
    expect(result.diagnostics).toEqual([]);
    expect(result.commands).toEqual([{ line: 1, words: ['mkdir', '-p', 'practice/03'] }]);
  });

  it('numbers every command line and skips blank and comment lines', () => {
    const result = compileCommands('# plan\nmkdir -p practice/03\n\ncd practice/03\n');
    expect(result.commands.map((command) => command.line)).toEqual([2, 4]);
    expect(result.commands.map((command) => command.words[0])).toEqual(['mkdir', 'cd']);
  });

  it('removes single quotes and keeps their spaces in one word', () => {
    const result = compileCommands("touch 'my notes.txt'");
    expect(result.commands[0]?.words).toEqual(['touch', 'my notes.txt']);
  });

  it('removes double quotes and keeps their spaces in one word', () => {
    const result = compileCommands('ls "a folder"');
    expect(result.commands[0]?.words).toEqual(['ls', 'a folder']);
  });

  it('does not read a hash inside a word as a comment', () => {
    const result = compileCommands('echo a#b');
    expect(result.commands[0]?.words).toEqual(['echo', 'a#b']);
  });

  it('reads a hash at the start of a word as a comment', () => {
    const result = compileCommands('cd practice/03 # enter the folder');
    expect(result.commands[0]?.words).toEqual(['cd', 'practice/03']);
  });

  it('keeps a hash inside quotes as a word', () => {
    const result = compileCommands('echo "#1"');
    expect(result.commands[0]?.words).toEqual(['echo', '#1']);
  });

  it('escapes the next character outside quotes', () => {
    const result = compileCommands('touch my\\ notes.txt');
    expect(result.commands[0]?.words).toEqual(['touch', 'my notes.txt']);
  });

  it('escapes a quote inside double quotes', () => {
    const result = compileCommands('echo "say \\"hi\\""');
    expect(result.commands[0]?.words).toEqual(['echo', 'say "hi"']);
  });

  it('keeps an empty quoted argument as one empty word', () => {
    const result = compileCommands('touch ""');
    expect(result.commands[0]?.words).toEqual(['touch', '']);
  });

  it('reports an unclosed single quote with its line and column', () => {
    const result = compileCommands('mkdir -p practice/03\ntouch \'notes.txt');
    expect(result.diagnostics).toEqual([{ line: 2, column: 7, code: 'unclosed-quote' }]);
  });

  it('reports an unclosed double quote', () => {
    const result = compileCommands('ls "a folder');
    expect(result.diagnostics).toEqual([{ line: 1, column: 4, code: 'unclosed-quote' }]);
  });

  it('reads CRLF text the same way as LF text', () => {
    const lf = compileCommands('mkdir -p practice/03\ncd practice/03');
    const crlf = compileCommands('mkdir -p practice/03\r\ncd practice/03');
    expect(crlf).toEqual(lf);
  });

  it('gives the same result on a second call', () => {
    const text = 'mkdir -p practice/03\ncd practice/03';
    expect(compileCommands(text)).toEqual(compileCommands(text));
  });

  it('compares word lists word for word', () => {
    expect(sameWords(['ls'], ['ls'])).toBe(true);
    expect(sameWords(['ls', '-a'], ['ls'])).toBe(false);
    expect(sameWords(['ls'], ['ls', '-a'])).toBe(false);
    expect(sameWords(['LS'], ['ls'])).toBe(false);
  });

  // Bash Reference Manual 3.1.2.3 (Double Quotes): inside double quotes a backslash is an
  // escape only before $, a backtick, a double quote, a backslash or a newline.
  it('keeps a backslash inside double quotes before an ordinary character', () => {
    expect(compileCommands('echo "a\\b"').commands[0]?.words).toEqual(['echo', 'a\\b']);
    expect(compileCommands('echo "a\\\\b"').commands[0]?.words).toEqual(['echo', 'a\\b']);
    expect(compileCommands('echo "\\$x"').commands[0]?.words).toEqual(['echo', '$x']);
  });

  it('separates a quoted special character from an unquoted one', () => {
    const same = (left: string, right: string): boolean => {
      const [first] = compileCommands(left).commands;
      const [second] = compileCommands(right).commands;
      return first !== undefined && second !== undefined && sameCommand(first, second);
    };
    // The shell expands the unquoted form only.
    expect(same('cd "~"', 'cd ~')).toBe(false);
    expect(same("cd '~'", 'cd ~')).toBe(false);
    expect(same('cd \\~', 'cd ~')).toBe(false);
    expect(same('cd ~"/x"', 'cd ~/x')).toBe(false);
    expect(same('ls "*.ts"', 'ls *.ts')).toBe(false);
    expect(same('ls \\*.ts', 'ls *.ts')).toBe(false);
    expect(same('ls "a?"', 'ls a?')).toBe(false);
    expect(same('echo "$HOME"', "echo '$HOME'")).toBe(false);
    expect(same('echo a ">" b', 'echo a > b')).toBe(false);
    // Two spellings of the same literal, or of the same expansion, stay equal.
    expect(same('cd ~/"x"', 'cd ~/x')).toBe(true);
    expect(same('cd "~"', "cd '~'")).toBe(true);
    expect(same('ls "*.ts"', 'ls \\*.ts')).toBe(true);
    expect(same('ls a~', 'ls "a~"')).toBe(true);
    expect(same('echo "$HOME"', 'echo $HOME')).toBe(true);
    expect(same('git add "."', 'git add .')).toBe(true);
  });
});
