/**
 * A small JSONC stream language (ADR 0011 §3, OI-029).
 *
 * JSONC is JSON with comments. No maintained grammar exists in the packages the app uses,
 * and the offline file must not fetch one. This parser highlights; it does not validate.
 * It covers the six cases the amendment names: line comments, block comments, a comment next
 * to a structural token, comment-like text inside a string, primitives and structure, and
 * malformed input.
 */

import { StreamLanguage, type StreamParser } from '@codemirror/language';
import { tags } from '@lezer/highlight';

interface JsoncState {
  inBlockComment: boolean;
}

const STRING = /^"(?:[^"\\\n]|\\.)*"/;
const NUMBER = /^-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?/;
const ATOM = /^(?:true|false|null)\b/;
const STRUCTURE = /^[{}[\],:]/;
const WORD = /^[A-Za-z_$][\w$]*/;

const parser: StreamParser<JsoncState> = {
  name: 'jsonc',
  startState: () => ({ inBlockComment: false }),
  token(stream, state) {
    if (state.inBlockComment) {
      while (!stream.eol()) {
        if (stream.match('*/')) {
          state.inBlockComment = false;
          break;
        }
        stream.next();
      }
      return 'comment';
    }

    if (stream.eatSpace()) return null;

    if (stream.match('//')) {
      stream.skipToEnd();
      return 'comment';
    }

    if (stream.match('/*')) {
      state.inBlockComment = true;
      while (!stream.eol()) {
        if (stream.match('*/')) {
          state.inBlockComment = false;
          break;
        }
        stream.next();
      }
      return 'comment';
    }

    // A string comes first, so // and /* inside it stay text, not comments.
    if (stream.match(STRING)) return 'string';
    if (stream.match(NUMBER)) return 'number';
    if (stream.match(ATOM)) return 'atom';
    if (stream.match(STRUCTURE)) return 'punctuation';

    // Malformed: a bare word, an unterminated string, or any other character.
    if (stream.match(WORD)) return 'invalid';
    stream.next();
    return 'invalid';
  },
  languageData: {
    commentTokens: { line: '//', block: { open: '/*', close: '*/' } },
    closeBrackets: { brackets: ['(', '[', '{', "'", '"'] },
  },
  /** A token name that is not here has no colour. */
  tokenTable: {
    comment: tags.comment,
    string: tags.string,
    number: tags.number,
    atom: tags.atom,
    punctuation: tags.punctuation,
    invalid: tags.invalid,
  },
};

export const jsonc = (): StreamLanguage<JsoncState> => StreamLanguage.define(parser);
