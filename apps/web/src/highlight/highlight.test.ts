import { describe, expect, it } from 'vitest';
import { EditorState, type Extension } from '@codemirror/state';
import { ensureSyntaxTree, syntaxHighlighting } from '@codemirror/language';
import { highlightTree } from '@lezer/highlight';
import { BLOCK_KINDS, BLOCK_LANGUAGES, isAllowedBlockPair, type BlockKind, type BlockLanguage } from '@ct/course-core';
import { grammarFor } from './grammar.ts';
import { codeHighlight } from './theme.ts';

interface Token {
  readonly text: string;
  readonly classes: string;
}

/** Highlight a sample the way the page does, and return the visible token classes. */
function tokens(text: string, language: BlockLanguage, kind: BlockKind): Token[] {
  const grammar: Extension | null = grammarFor(language, kind);
  const state = EditorState.create({
    doc: text,
    extensions: [syntaxHighlighting(codeHighlight), ...(grammar === null ? [] : [grammar])],
  });
  const tree = ensureSyntaxTree(state, state.doc.length, 5000);
  if (tree === null) throw new Error('the sample did not parse');

  const found: Token[] = [];
  highlightTree(tree, codeHighlight, (from, to, classes) => {
    found.push({ text: state.doc.sliceString(from, to), classes });
  });
  return found;
}

const classesOf = (sample: Token[], text: string): string[] =>
  sample.filter((token) => token.text === text).map((token) => token.classes);

describe('grammar selection', () => {
  it('maps every language and kind pair to its own grammar', () => {
    expect(grammarFor('typescript', 'code')).not.toBeNull();
    expect(grammarFor('javascript', 'code')).not.toBeNull();
    expect(grammarFor('json', 'configuration')).not.toBeNull();
    expect(grammarFor('jsonc', 'configuration')).not.toBeNull();
    expect(grammarFor('bash', 'command')).not.toBeNull();
    expect(grammarFor('powershell', 'command')).not.toBeNull();
  });

  it('gives terminal output no grammar', () => {
    expect(grammarFor('text', 'output')).toBeNull();
  });

  it('gives every allowed pair a grammar, and plain text none', () => {
    for (const kind of BLOCK_KINDS) {
      for (const language of BLOCK_LANGUAGES) {
        if (!isAllowedBlockPair(language, kind)) continue;
        if (language === 'text' || kind === 'output') {
          expect(grammarFor(language, kind), `${language}/${kind}`).toBeNull();
        } else {
          expect(grammarFor(language, kind), `${language}/${kind}`).not.toBeNull();
        }
      }
    }
  });

  const samples: ReadonlyArray<readonly [BlockLanguage, BlockKind, string]> = [
    ['typescript', 'code', 'const count: number = 1;'],
    ['javascript', 'code', 'function add(a, b) { return a + b; }'],
    ['json', 'configuration', '{"count": 1}'],
    ['jsonc', 'configuration', '// a note\n{"count": 1}'],
    ['bash', 'command', 'mkdir -p practice/03'],
    ['powershell', 'command', '$items = Get-ChildItem -Path C:\\work'],
  ];

  it('puts a token class on a sample in every specified language', () => {
    for (const [language, kind, sample] of samples) {
      const found = tokens(sample, language, kind);
      expect(found.length, `${language} has no token`).toBeGreaterThan(0);
      expect(
        found.some((token) => token.classes.startsWith('tok-')),
        `${language} has no token class`,
      ).toBe(true);
    }
  });

  it('highlights TypeScript keywords and types', () => {
    const sample = tokens('const count: number = 1;', 'typescript', 'code');
    expect(classesOf(sample, 'const').join(' ')).toContain('tok-keyword');
    expect(classesOf(sample, 'number').join(' ')).toContain('tok-type');
    expect(classesOf(sample, '1').join(' ')).toContain('tok-number');
  });

  it('never gives a shell command the TypeScript grammar', () => {
    const sample = tokens('const count: number = 1;', 'bash', 'command');
    expect(sample.some((token) => token.classes.includes('tok-keyword'))).toBe(false);
  });

  it('highlights a bash command that is alone on its line, and no other lone word', () => {
    const command = classesOf(tokens('mkdir a', 'bash', 'command'), 'mkdir');
    expect(command).toHaveLength(1);
    expect(classesOf(tokens('cd ~\npwd', 'bash', 'command'), 'pwd')).toEqual(command);
    expect(classesOf(tokens('cat <<END\npwd\nEND', 'bash', 'command'), 'pwd')).not.toEqual(command);
    expect(classesOf(tokens('./tool', 'bash', 'command'), './tool')).toEqual([]);
  });

  it('highlights a JSON key and a JSON number', () => {
    const sample = tokens('{"count": 1, "ok": true}', 'json', 'configuration');
    expect(sample.some((token) => token.classes.includes('tok-property'))).toBe(true);
    expect(classesOf(sample, '1').join(' ')).toContain('tok-number');
  });

  it('highlights a PowerShell variable and command', () => {
    const sample = tokens('$items = Get-ChildItem -Path C:\\work', 'powershell', 'command');
    expect(sample.length).toBeGreaterThan(0);
    expect(classesOf(sample, '$items').join(' ')).toContain('tok-variable');
  });
});

describe('JSONC grammar, the six ADR 0011 cases', () => {
  const lineComment = '// a line comment';
  const blockComment = '/* a block comment */';

  it('marks a line comment as a comment', () => {
    const sample = tokens(`{\n  ${lineComment}\n}`, 'jsonc', 'configuration');
    expect(classesOf(sample, lineComment).join(' ')).toContain('tok-comment');
  });

  it('marks a block comment as a comment, also across lines', () => {
    const one = tokens(`{ ${blockComment} }`, 'jsonc', 'configuration');
    expect(classesOf(one, blockComment).join(' ')).toContain('tok-comment');

    const many = tokens(`{\n/* first\nsecond */\n"a": 1\n}`, 'jsonc', 'configuration');
    expect(classesOf(many, '/* first').join(' ')).toContain('tok-comment');
    expect(many.some((token) => token.text.includes('second */') && token.classes.includes('tok-comment'))).toBe(true);
  });

  it('keeps a comment next to a structural token separate from the token', () => {
    const sample = tokens('{ "a": 1, // next to a value\n}', 'jsonc', 'configuration');
    expect(classesOf(sample, '"a"').join(' ')).toContain('tok-string');
    expect(classesOf(sample, ':').join(' ')).toContain('tok-punctuation');
    expect(classesOf(sample, '// next to a value').join(' ')).toContain('tok-comment');
  });

  it('does not read a comment-like string as a comment', () => {
    const url = '"https://example.test/*not a comment*/"';
    const sample = tokens(`{ "url": ${url} }`, 'jsonc', 'configuration');
    expect(classesOf(sample, url).join(' ')).toContain('tok-string');
    expect(sample.some((token) => token.text.includes('example.test') && token.classes.includes('tok-comment'))).toBe(
      false,
    );
  });

  it('marks the primitives and the structure', () => {
    const sample = tokens('{ "ok": true, "none": null, "n": -3e2, "v": false, "list": [] }', 'jsonc', 'configuration');
    expect(classesOf(sample, 'true').join(' ')).toContain('tok-atom');
    expect(classesOf(sample, 'null').join(' ')).toContain('tok-atom');
    expect(classesOf(sample, 'false').join(' ')).toContain('tok-atom');
    expect(classesOf(sample, '-3e2').join(' ')).toContain('tok-number');
    expect(classesOf(sample, '{').join(' ')).toContain('tok-punctuation');
    expect(sample.some((token) => token.text.includes('[') && token.classes.includes('tok-punctuation'))).toBe(true);
  });

  it('marks malformed input instead of guessing', () => {
    const bare = tokens('{ "a": oops }', 'jsonc', 'configuration');
    expect(bare.some((token) => token.text === 'oops' && token.classes.includes('tok-invalid'))).toBe(true);

    const unterminated = tokens('{ "a": "no end }', 'jsonc', 'configuration');
    expect(unterminated.some((token) => token.classes.includes('tok-invalid'))).toBe(true);
  });
});
