/**
 * Pick a grammar from a block's stored `language` and `kind` (ADR 0011 §4, ADR 0012).
 *
 * The data decides, never the surface. A shell command cannot receive the TypeScript
 * grammar, because the block says `bash` and `command`. Terminal output and any `text`
 * block have no grammar: they render as plain text.
 *
 * Every grammar is bundled from `node_modules`. Nothing is fetched at runtime.
 */

import { javascript } from '@codemirror/lang-javascript';
import { json } from '@codemirror/lang-json';
import { StreamLanguage } from '@codemirror/language';
import type { Extension } from '@codemirror/state';
import { powerShell } from '@codemirror/legacy-modes/mode/powershell';
import { shell } from '@codemirror/legacy-modes/mode/shell';
import type { BlockKind, BlockLanguage } from '@ct/course-core';
import { jsonc } from './jsonc.ts';

/**
 * The shell mode knows a fixed list of commands, so a command such as `pwd` that is alone on its line
 * gets no token. A lone lower-case word outside a string or here-document is a command (OI-034).
 */
const shellWithLoneCommand: typeof shell = {
  ...shell,
  token(stream, state) {
    const style = shell.token(stream, state);
    const word = stream.current();
    const open = (state as { readonly tokens: readonly unknown[] }).tokens.length > 0;
    return !style && !open && /^[a-z][\w-]*$/.test(word) && word === stream.string.trim() ? 'builtin' : style;
  },
};

const bash = (): Extension => StreamLanguage.define(shellWithLoneCommand);
const powershell = (): Extension => StreamLanguage.define(powerShell);

/** A grammar for a block, or `null` when the block is plain text. */
export function grammarFor(language: BlockLanguage, kind: BlockKind): Extension | null {
  if (kind === 'output' || language === 'text') return null;

  switch (language) {
    case 'typescript':
      return javascript({ typescript: true });
    case 'javascript':
      return javascript();
    case 'json':
      return json();
    case 'jsonc':
      return jsonc();
    case 'bash':
      return bash();
    case 'powershell':
      return powershell();
  }
}
