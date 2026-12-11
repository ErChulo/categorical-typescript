import { describe, expect, it } from 'vitest';
import { compileCommands, sameWords } from './compiler.ts';

describe('command compiler', () => {
  it('splits a line into words and keeps the line number', () => {
    const result = compileCommands('mkdir -p practice/03');
    expect(result.diagnostics).toEqual([]);
    expect(result.commands).toEqual([
      { line: 1, words: ['mkdir', '-p', 'practice/03'], firstWordQuoted: false },
    ]);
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

  it('marks a command name that a quote or an escape formed', () => {
    expect(compileCommands('"mkdir" -p practice/03').commands[0]?.firstWordQuoted).toBe(true);
    expect(compileCommands('mk\\dir -p practice/03').commands[0]?.firstWordQuoted).toBe(true);
    expect(compileCommands('""mkdir -p practice/03').commands[0]?.firstWordQuoted).toBe(true);
  });

  it('leaves a quoted argument unflagged', () => {
    const result = compileCommands('touch "my notes.txt"');
    expect(result.commands[0]?.words).toEqual(['touch', 'my notes.txt']);
    expect(result.commands[0]?.firstWordQuoted).toBe(false);
  });

  it('compares word lists word for word', () => {
    expect(sameWords(['ls'], ['ls'])).toBe(true);
    expect(sameWords(['ls', '-a'], ['ls'])).toBe(false);
    expect(sameWords(['ls'], ['ls', '-a'])).toBe(false);
    expect(sameWords(['LS'], ['ls'])).toBe(false);
  });
});
